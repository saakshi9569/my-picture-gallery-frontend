import React, { useState, useEffect, useRef, useContext } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { Container, Typography, Box, Card, CardContent, Grid, AppBar, Toolbar, LinearProgress, Dialog, DialogActions, DialogContent, TextField, Button, DialogTitle } from "@mui/material";
import PhotoAlbumIcon from '@mui/icons-material/PhotoAlbum';
import HttpRequests from "../../utils/HttpRequests";
import URLS from "../../utils/constant";
import { SnackbarContext } from '../../context/SnackbarProvider';
import './common.css';
import Loader from "../../components/Loader/loader";

const primaryColor = "#4e97b1f5";

const AlbumsPage = () => {
    const { eventId } = useParams();
    const [albums, setAlbums] = useState([]);
    const [selectedAlbum, setSelectedAlbum] = useState(null);
    const fileInputRef = useRef(null);
    const { showMessage } = useContext(SnackbarContext);
    const [uploadProgress, setUploadProgress] = useState({});
    const [uploadStats, setUploadStats] = useState({
        total: 0,
        completed: 0,
        inProgress: 0,
    });
    const [passwordModalOpen, setPasswordModalOpen] = useState(true);
    const [inputPassword, setInputPassword] = useState('');
    const [isloading, issetloading] = useState(false);

    useEffect(() => {
        if (!eventId) return;

        // const fetchAlbums = async () => {
        //     try {
        //         const request = new HttpRequests();
        //         const response = await request.get(URLS.getAlbums(eventId));

        //         if (response.status === 200 && response.data?.albums) {
        //             setAlbums(response.data.albums);
        //         } else {
        //             console.error("Failed to fetch albums:", response.data || response.error);
        //         }
        //     } catch (error) {
        //         console.error("Error fetching albums:", error);
        //     }
        // };
    }, [eventId]);

    const fetchAlbums = async () => {
        try {
            const request = new HttpRequests();
            const response = await request.get(URLS.getAlbums(eventId));

            if (response.status === 200 && response.data?.albums) {
                setAlbums(response.data.albums);
            } else {
                console.error("Failed to fetch albums:", response.data || response.error);
            }
        } catch (error) {
            console.error("Error fetching albums:", error);
        }
    };

    const handlePhotographerAccess = async () => {
        try {
            if (!inputPassword) {
                showMessage("Password is required", "error");
                return;
            }
            const body = {
                eventId: eventId,
                password: inputPassword
            }
            const request = new HttpRequests();
            const response = await request.post(URLS.photographerAccess, body);
            if (response.status === 200) {
                setPasswordModalOpen(false);
                fetchAlbums();
                // showMessage("Access granted", "success");
            }
        } catch (err) {
            console.error("Error in attendee:", err);
            showMessage(err.error || "Something went wrong", "error");
        } finally {
            issetloading(false);
        }
    }

    const handleAlbumClick = (album) => {
        console.log("Selected Album:", album);
        if (!album?.album_id) {
            console.error("Album ID is missing in fetched data:", album);
            return;
        }
        setSelectedAlbum(album);
        fileInputRef.current?.click();
    };

    const MAX_PARALLEL_UPLOADS = 100;
    const handleMutipartUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (!selectedAlbum || files.length === 0) {
            showMessage("Please select files and an album.", "error");
            return;
        }

        const filenames = files.map(file => file.name);
        const chunkSize = 5 * 1024 * 1024; // 5MB
        const request = new HttpRequests();

        // Init progress UI early
        const progressInit = {};
        files.forEach(file => {
            progressInit[file.name] = 0;
        });
        setUploadProgress(progressInit);
        setUploadStats({
            total: files.length,
            completed: 0,
            inProgress: files.length,
        });

        try {
            // Step 1: Initiate multipart uploads
            const initiateResponse = await request.post(URLS.multipartUpload(eventId, selectedAlbum.album_id), { filenames });
            const uploadInfoList = initiateResponse.data;

            // Step 2: Prepare request for presigned URLs (batch)
            const filesPayload = uploadInfoList.map((info, i) => ({
                uploadId: info.uploadId,
                filePath: info.filePath,
                partsCount: Math.ceil(files[i].size / chunkSize),
            }));

            const presignedRes = await request.post(URLS.getSignedUrl, { files: filesPayload });
            const presignedData = presignedRes.data;

            // Step 3: Create task queue
            const taskQueue = [];
            const partsMap = {};  // filePath -> { uploadId, parts, totalParts, completedParts, lock }
            const completePromises = [];

            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const baseFileName = file.name.split(".")[0];
                console.log("baseFileName", baseFileName);
                const { filePath, uploadId } = uploadInfoList[i];
                // const { presignedUrls } = presignedData.find(p => p.filePath === filePath);
                const { presignedUrls } = presignedData[baseFileName];
                partsMap[filePath] = {
                    uploadId,
                    parts: [],
                    totalParts: presignedUrls.length,
                    completedParts: 0,
                    lock: false,
                    filename: file.name,
                };
                // uploadProgressTracker[file.name] = 0;

                for (let partIndex = 0; partIndex < presignedUrls.length; partIndex++) {
                    const partNumber = partIndex + 1;
                    const start = partIndex * chunkSize;
                    const end = Math.min(start + chunkSize, file.size);
                    const blob = file.slice(start, end);
                    const url = presignedUrls[partIndex].url;
                    taskQueue.push(async () => {
                        const fileData = partsMap[filePath];
                        try {
                            const response = await axios.put(url, blob, {
                                headers: { 'Content-Type': 'application/octet-stream' },
                            });
                            const etag = response.headers.etag.replace(/"/g, '');
                            fileData.parts.push({ partNumber: partNumber, ETag: etag });
                            fileData.completedParts++;

                            const percent = Math.round((fileData.completedParts / fileData.totalParts) * 100);
                            setUploadProgress(prev => ({
                                ...prev,
                                [fileData.filename]: percent,
                            }));
                        } catch (err) {
                            console.error(`Skipped part ${partNumber} of ${file.name}: ${err.message}`);
                        }

                        // Check if file upload is complete
                        if (fileData.completedParts === fileData.totalParts && !fileData.lock) {
                            fileData.lock = true;
                            const completePromise = request.post(URLS.completeUpload, {
                                uploadId: fileData.uploadId,
                                filePath,
                                parts: fileData.parts.sort((a, b) => a.PartNumber - b.PartNumber),
                            }).then(() => {
                                console.log(`Completed upload for ${fileData.filename}`);
                                setUploadStats(prev => ({
                                    ...prev,
                                    completed: prev.completed + 1,
                                    inProgress: prev.inProgress - 1,
                                }));
                            });
                            completePromises.push(completePromise);
                        }

                    })
                }
            }

            // Step 4: Run parallel uploads with sliding window
            const runConcurrentUploads = async (tasks, maxParallel) => {
                const active = new Set();
                for (const task of tasks) {
                    const promise = task().finally(() => active.delete(promise));
                    active.add(promise);
                    if (active.size >= maxParallel) {
                        await Promise.race(active);
                    }
                }
                await Promise.all(active);
            }

            await runConcurrentUploads(taskQueue, MAX_PARALLEL_UPLOADS);

            // Step 5: Wait for all completeUpload calls to finish
            await Promise.all(completePromises);

            setTimeout(() => {
                setUploadStats({ total: 0, completed: 0, inProgress: 0 });
                setUploadProgress({});
            }, 2000);
            showMessage("All files uploaded successfully!", "success");
        } catch (error) {
            // console.error("Multipart upload failed", error);
            showMessage("Multipart upload failed.", "error");
        }
    };

    return (
        <Container maxWidth="lg">
            {isloading && (<Loader />)}
            <Box textAlign="center" mt={5}>
                <AppBar position="static" sx={{ backgroundColor: primaryColor }}>
                    <Toolbar>
                        <Typography variant="h6" noWrap>Albums</Typography>
                    </Toolbar>
                </AppBar>
            </Box>

            <Grid container spacing={3} mt={3}>
                {albums.length === 0 ? (
                    <Grid item xs={12}>
                        <Typography variant="h6" color="textSecondary" textAlign="center">
                            No album found. Please create an album for this event to upload images.
                        </Typography>
                    </Grid>
                ) : (albums.map((album, index) => (
                    <Grid item key={index} xs={12} sm={6} md={4} lg={3}>
                        <Card
                            sx={{
                                position: "relative",
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "center",
                                alignItems: "center",
                                p: 2,
                                height: 120,
                                boxShadow: 3,
                                borderRadius: 3,
                                cursor: "pointer",
                                transition: "transform 0.3s ease-in-out",
                                "&:hover": { transform: "scale(1.05)", boxShadow: 6 },
                            }}
                            onClick={() => handleAlbumClick(album)}
                        >
                            <PhotoAlbumIcon fontSize="large" color="primary" sx={{ fontSize: 50 }} />
                            <CardContent sx={{ textAlign: "center", padding: 1 }}>
                                <Typography variant="body1" fontWeight="bold">{album.album_name}</Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                ))
                )}
            </Grid>


            {/* Hidden file input */}
            <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                style={{ display: "none" }}
                multiple
                onChange={handleMutipartUpload}
            />

            {uploadStats.total > 0 && (
                <div
                    style={{
                        position: "fixed",
                        bottom: "20px",
                        right: "20px",
                        background: "#000",
                        color: "#fff",
                        padding: "14px 18px",
                        borderRadius: "12px",
                        minWidth: "280px",
                        zIndex: 9999,
                        boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
                    }}
                >
                    <div style={{ fontWeight: "bold", marginBottom: "10px" }}>
                        Uploading {uploadStats.total} file{uploadStats.total > 1 ? "s" : ""}
                    </div>
                    <div style={{ marginBottom: "10px" }}>
                        {uploadStats.completed} done | {uploadStats.inProgress} in progress
                    </div>
                    <div style={{ maxHeight: "200px", overflowY: "auto", fontSize: "14px", scrollbarWidth: 'none', msOverflowStyle: 'none' }} className="hide-scrollbar">
                        {Object.entries(uploadProgress).map(([fileName, progress]) => (
                            progress < 100 && (
                                <Box key={fileName} sx={{ mb: 2 }}>
                                    <Typography variant="body2" sx={{ mb: 0.5 }}>{fileName}</Typography>
                                    <LinearProgress
                                        variant="determinate"
                                        value={progress}
                                        sx={{
                                            height: 4,
                                            borderRadius: 4,
                                            backgroundColor: '#444',
                                            '& .MuiLinearProgress-bar': {
                                                backgroundColor: 'primary',
                                            },
                                        }}
                                    />
                                    <Typography variant="caption" sx={{ mt: 0.5, display: 'block', textAlign: 'right' }}>
                                        {progress}%
                                    </Typography>
                                </Box>
                            )
                        ))}

                    </div>
                </div>
            )}


            {/* Password modal of attendee page */}
            <Dialog open={passwordModalOpen} disableEscapeKeyDown >
                <DialogTitle>Photographer Access Password</DialogTitle>
                <DialogContent>
                    <Box sx={{ minWidth: 300 }}>
                        <TextField
                            label="Password"
                            type="password"
                            fullWidth
                            margin="dense"
                            variant="outlined"
                            value={inputPassword}
                            onChange={(e) => setInputPassword(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    handlePhotographerAccess();
                                }
                            }}
                            autoFocus
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button variant="contained" color="primary" onClick={handlePhotographerAccess}>
                        Submit
                    </Button>
                </DialogActions>
            </Dialog>

        </Container>
    );
};

export default AlbumsPage;

