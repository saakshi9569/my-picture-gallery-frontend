import React, { useState, useEffect, useRef, useContext } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import {
    Container, ImageList, InputAdornment, ImageListItem, LinearProgress, Typography, Box, Card,
    CardContent, Checkbox, Grid, Tooltip, AppBar, Toolbar, Button, CircularProgress, Dialog,
    DialogTitle, DialogContent, TextField, DialogActions, IconButton, ListItem, ListItemText, List
} from "@mui/material";
import {
    PhotoAlbumIcon,
    UploadFileIcon,
    PersonSearchIcon,
    CalendarViewDayIcon,
    DownloadingIcon,
    InfoOutlinedIcon,
    MailIcon,
    CloseIcon,
    CloudUploadIcon,
    DeleteOutlineIcon,
    ArrowBackIcon,
    CheckCircleOutlineIcon,
} from "../../utils/icons";
import './common.css';
import moment from 'moment';
import URLS from "../../utils/constant";
import "react-photo-view/dist/react-photo-view.css";
import HttpRequests from "../../utils/HttpRequests";
import Loader from "../../components/Loader/loader";
import { SnackbarContext } from "../../context/SnackbarProvider";
import { PhotoProvider, PhotoView } from "react-photo-view";
import { useNavigate } from 'react-router-dom';

const primaryColor = "#0a475e";

const CommonPage = ({ isAlbum = false }) => {
    const navigate = useNavigate();
    const { eventId, albumId } = useParams();
    const [isAttendee, setIsAttendee] = useState(false);
    const [albums, setAlbums] = useState([]);
    const [data, setData] = useState(null);
    const [temptoken, setTempToken] = useState("");
    const [eventData, setEventData] = useState(null);
    const [uuidValue, setUuidValue] = useState(null);
    const [matchedImages, setMatchedImages] = useState([]);
    const fileInputRef = useRef(null);
    const [imageDeleteModal, setDeleteImageModal] = useState(false);
    const [singleImageDeleteModal, setSingleImageDeleteModal] = useState(false);
    const [imageToDelete, setImageToDelete] = useState(null);
    const [matchloader, setMatchloader] = useState(false);
    const { showMessage } = useContext(SnackbarContext);
    const [passwordModalOpen, setPasswordModalOpen] = useState(false);
    const [inputPassword, setInputPassword] = useState('');
    const [isloading, issetloading] = useState(false);
    const [visibleCount, setVisibleCount] = useState(40);
    const [expanded, setExpanded] = useState(true);
    const [hasSearched, setHasSearched] = useState(false);
    const [selectedImages, setSelectedImages] = useState([]);
    const [isImageLoaded, setIsImageLoaded] = useState([0]);
    const [emailModalOpen, setEmailModalOpen] = useState(false);
    const [email, setEmail] = useState("");
    const [viewData, setViewData] = useState(false);
    const [selectedAlbum, setSelectedAlbum] = useState(null);
    const [uploadProgress, setUploadProgress] = useState({});
    const [isAccess, setIsAccess] = useState(false);
    const [blinkModal , setBlinkModal] = useState(false);
    const [blinkUsed , setBlinkUsed] = useState(false);
    const [viewAllVisible, setViewAllVisible] = useState(false);
    const [version, setVersion] = useState(null);
    const [duplicateImageModal, setDuplicateImageModal] = useState(false);
    const [duplicateImages, setDuplicateImages] = useState([]);
    const [duplicateHashes, setDuplicateHashes] = useState([]);
    const [pendingFiles, setPendingFiles] = useState([]);
    const isAllDuplicate = duplicateImages.length === pendingFiles.length;

    const [uploadStats, setUploadStats] = useState({
        total: 0,
        completed: 0,
        inProgress: 0,
    });
    const capitalizeFirst = (str) =>
        str ? str.charAt(0).toUpperCase() + str.slice(1) : '';

    const toggleAlbumVisibility = () => {
        setExpanded((prev) => !prev);
    };

    const isAlbumWithin60Days = (createdAt) => {
        const createdDate = moment(createdAt);
        const currentDate = moment();
        const diffInDays = currentDate.diff(createdDate, 'days');
        return diffInDays <= 60;
    };

    useEffect(() => {
        const url = window.location.pathname;
        if (!eventId && !albumId) return;
        const token = localStorage.getItem("token");
        if (url.includes("/attendees/")) {
            setIsAttendee(true);
        } else {
            setIsAttendee(false);
        }


        if (token) {
            if (url.startsWith("/events/photographer/")) {
                handleHostAccess("events", eventId);
            } else {
                handleHostAccess("album", albumId);
            }
        } else {
            setIsAccess(true);
            setPasswordModalOpen(true);
        }

    }, [eventId, albumId]);

    useEffect(() => {
        if (temptoken) {
            fetchAlbums()
        }
    }, [temptoken]);

    const handleNavigateToEvent = () => {
        navigate('/events'); // change this path as per your routing setup
    };

    const handleHostAccess = async (type, id) => {
        if (!id) return;
        try {
            const request = new HttpRequests();

            const url = type === "events"
                ? URLS.photographerHostAccess
                : URLS.albumPhotographerHostAccess;

            const payload = type === "events"
                ? { eventId: id }
                : { albumId: id };

            const response = await request.post(url, payload);

            if (response.status === 200) {
                if (type === "album") {
                    setUuidValue(response.data.event_uuid);
                    setData(response.data.album_details);
                    setBlinkUsed(response.data.album_details.blink_detect);
                    setViewAllVisible(isAttendee ? response.data.viewall_status === 'enable' : false);
                } else {
                    fetchAlbums();
                    setEventData(response.data.event_details);
                    setViewAllVisible(isAttendee ? response.data.event_details.viewall_status === 'enable' : false);
                }
                setVersion(response.data.event_version);
            }
        } catch (error) {
            if (error.status === 404) {
                setPasswordModalOpen(true);
            } else {
                console.error("Error during host access:", error);
            }
        }
    };

    const fetchAlbums = async () => {
        if (!eventId) return;
        try {
            const request = new HttpRequests();
            const response = await request.get(URLS.getAlbums(eventId), {}, {
                headers: {
                    "x-temp-token": temptoken
                }
            });

            if (response.status === 200 && response.data?.albums) {
                setAlbums(response.data.albums);
            } else {
                console.error("Failed to fetch albums:", response.data || response.error);
            }
        } catch (error) {
            console.error("Error fetching albums:", error);
        }
    };

    const handleFindMe = async (event) => {
        setHasSearched(true);
        const file = event.target.files[0];
        if (!file) return;
        const formData = new FormData();
        formData.append("image", file);
        setMatchloader(true);
        setMatchedImages([]);
        try {
            const request = new HttpRequests();
            let response
            if (isAlbum) {
                if (!albumId) {
                    showMessage("Album ID missing", "error");
                    setMatchloader(false);
                    return;
                }
                formData.append("albumId", albumId);
                response = await request.post(URLS.albumMatchingImages, formData, {
                    "Content-Type": "multipart/form-data",
                    "x-temp-token": temptoken
                });
            } else {
                if (!eventId) {
                    showMessage("Event ID missing", "error");
                    setMatchloader(false);
                    return;
                }
                response = await request.post(URLS.findAlbumImage(eventId), formData, {
                    "Content-Type": "multipart/form-data",
                    "x-temp-token": temptoken,
                });
            }
            if (response.status === 200) {

                setMatchedImages(response.data.matchedImages);
                showMessage(response.message, "success");
                setViewData(true);
                if (!isAlbum) {
                    setExpanded(false);
                }
            } else {
                console.error("Error:", response.data.error || "Unknown error");
            }
        } catch (err) {
            showMessage(err.error || "Something went wrong", "error");
        } finally {
            setMatchloader(false);
        }
    }

    const handleViewAllImages = async () => {
        issetloading(true);
        setHasSearched(true);
        try {
            const request = new HttpRequests();
            let response;
            if (!isAlbum) {
                const viewAllBody = { eventId: eventId }
                const viewAllUrl = isAttendee ? URLS.attendeeViewAllImages : URLS.ViewAllImages;
                response = await request.post(viewAllUrl, viewAllBody, {
                    "x-temp-token": temptoken,
                },
             );
            } else {
                const viewAllBody = { albumId: albumId }
                const viewAllUrl = isAttendee ? URLS.attendeeAlbumImages : URLS.albumImages;
                response = await request.post(viewAllUrl, viewAllBody, {
                    "x-temp-token": temptoken
                });
            }
            if (response.status === 200) {
                setMatchedImages(response.data.images);
                showMessage(response.message, "success");
                setViewData(true);
                if (!isAlbum) {
                    setExpanded(false);
                }
            }
        } catch (err) {
            console.error("Error fetching images:", err);
            if(err.status === 400){
                showMessage(err.message || "No images found for this event.", "error");
            }
        } finally {
            issetloading(false);
        }
    }

    const handleCheckboxChange = (imgUrl) => {
        setSelectedImages((prev) =>
            prev.includes(imgUrl)
                ? prev.filter((url) => url !== imgUrl)
                : [...prev, imgUrl]
        );
    };

    const downloadSingleImage = (imageUrl) => {
        const currentId = isAlbum ? uuidValue : eventId;
        if (!currentId) {
            showMessage("Event ID missing", "error");
            return;
        }
        const eventIdHd = `${currentId}`;
        // Modify imageUrl path to replace first folder after '/image/' with eventIdHd
        const [baseUrl, pathAfterImage] = imageUrl.split('/image/');
        if (!pathAfterImage) {
            showMessage("Invalid image URL", "error");
            return;
        }
        const parts = pathAfterImage.split('/');
        parts[0] = eventIdHd;  // replace first folder with eventIdHd
        const newPath = parts.join('/');
        const newUrl = `${baseUrl}/image/${newPath}?q=hd`;

        const link = document.createElement("a");
        link.href = newUrl;
        const fileName = newPath.split('/').pop() || 'image.jpg';
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setSelectedImages([]);
        showMessage("Downloading image...", "success");
        // setSelectedImages(null);
    };

    const handledownloadImage = async (selectedImages) => {
        issetloading(true);
        const currentId = isAlbum
            ? (uuidValue || null)
            : (eventData?.uuid || eventId);

        if (!currentId || selectedImages.length === 0) {
            showMessage("Missing Event ID or no images selected", "error");
            issetloading(false);
            return;
        }

        const eventIdHd = `${currentId}_hd`;
        const albumPaths = selectedImages.map(url => {
            const pathAfterImage = url.split('/image/')[1];
            const parts = pathAfterImage.split('/');
            parts[0] = eventIdHd;
            return parts.join('/');
        });
        try {
            const imageBody = {
                eventId: eventIdHd,
                albumPaths,
                email,
            };
            const request = new HttpRequests();
            const response = await request.post(URLS.downloadImage, imageBody, {
                "x-temp-token": temptoken,
            });
            if (response.status === 200) {
                showMessage(response.message, "success");
                setSelectedImages([]);
            }
        } catch (err) {
            showMessage(err.error || "Something went wrong during download.", "error");
        } finally {
            issetloading(false);
            setEmail("");
            setSelectedImages([]);
        }
    };

    const handleAccess = async () => {
        issetloading(true);
        try {
            if (!inputPassword) {
                showMessage("Password is required", "error");
                return;
            }
            const currentId = isAlbum ? albumId : eventId;
            const body = {
                password: inputPassword,
                ...(isAlbum ? { albumId: currentId } : { eventId: currentId }),
            };

            const request = new HttpRequests();
            const accessUrl = isAttendee
                ? (isAlbum ? URLS.albumAttendeeAccess : URLS.attendeeAccess)
                : (isAlbum ? URLS.albumPhotographerAccess : URLS.photographerAccess);
            const response = await request.post(accessUrl, body);

            if (response.status === 200) {
                setPasswordModalOpen(false);
                if (isAlbum) {
                    setTempToken(response.data.token);
                    setUuidValue(response.data.event_uuid);
                    setData(response.data.album_details);
                    setBlinkUsed(response.data.album_details.blink_detect);
                    setViewAllVisible(response.data.viewall_status === 'enable');
                } else {
                    setTempToken(response.data.token);
                    setEventData(response.data.event_details);
                    setViewAllVisible(response.data.event_details.viewall_status === 'enable');
                }
                setVersion(response.data.event_version);
            }
        } catch (err) {
            console.error("Error during access:", err);
            showMessage(err.error || "Something went wrong", "error");
        } finally {

            issetloading(false);
        }
    };

    //photographer logic

    const handleAlbumClick = (album) => {
        if (!album?.album_id) {
            console.error("Album ID is missing in fetched data:", album);
            return;
        }
        setSelectedAlbum(album);
        fileInputRef.current?.click();
    };

    const sanitizeFilename = (filename) => {
        const lastDotIndex = filename.lastIndexOf('.');
        const ext = lastDotIndex >= 0 ? filename.slice(lastDotIndex) : '';
        const nameWithoutExt = lastDotIndex >= 0 ? filename.slice(0, lastDotIndex) : filename;
        const sanitized = nameWithoutExt.replace(/[^a-zA-Z0-9]/g, '');
        return sanitized + ext;
    };

    const MAX_PARALLEL_UPLOADS = 100;
    const handleMutipartUpload = async (files, currentAlbumId, currentEventId) => {
      const sanitizedFiles = files.map((file) => ({
        file,
        sanitizedName: sanitizeFilename(file.name),
      }));
      const allowedExtensions = ["jpg", "jpeg", "png", "heic", "heif"];

      const invalidFiles = sanitizedFiles.filter(({ file }) => {
        const parts = file.name.split(".");
        const ext = parts.length > 1 ? parts.pop().toLowerCase() : "";
        return !allowedExtensions.includes(ext);
      });

      if (invalidFiles.length > 0) {
        const invalidNames = invalidFiles.map((f) => f.file.name).join(", ");
        showMessage(
          `Invalid image format: ${invalidNames}. Only JPEG, JPG, PNG, HEIC, and HEIF are supported.`,
          "error",
        );
        return;
      }
      // const filenames = sanitizedFiles.map(f => f.sanitizedName);
      const filenames = sanitizedFiles.map((f) => ({
        name: f.sanitizedName,
        originalName: f.file.name,
        sha256Hash: f.file.sha256Hash,
        size: f.file.size,
      }));
      const totalUploadSizeBytes = filenames.reduce(
        (acc, f) => acc + (f.size || 0),
        0,
      );
      const fileCount = sanitizedFiles.length;

      const chunkSize = 5 * 1024 * 1024; // 5MB
      try {
        const request = new HttpRequests();
        const memoryCheckRes = await request.post(
          URLS.checkMemoryLimit,
          {
            fileSizeBytes: totalUploadSizeBytes,
            albumId: currentAlbumId,
            fileCount: fileCount,
          },
          {
            "x-temp-token": temptoken,
          },
        );

        if (memoryCheckRes.status !== 200) {
          // Backend responded with error, show the error message
          showMessage(
            memoryCheckRes.data?.error ||
              "Upload size exceeds your storage limit.",
            "error",
          );
          return;
        }

        // Init progress UI early
        const progressInit = {};
        sanitizedFiles.forEach(({ sanitizedName }) => {
          progressInit[sanitizedName] = 0;
        });
        setUploadProgress(progressInit);
        setUploadStats({
          total: sanitizedFiles.length,
          completed: 0,
          inProgress: sanitizedFiles.length,
        });

        // Step 1: Initiate multipart uploads
        let initiateResponse;
        await request
          .post(
            URLS.multipartUpload(currentEventId, currentAlbumId),
            { filenames },
            {
              "x-temp-token": temptoken,
            },
          )
          .then((res) => {
            initiateResponse = res;
          })
          .catch((err) => {
            setUploadProgress({});
            setUploadStats({ total: 0, completed: 0, inProgress: 0 });
            showMessage("Failed to initiate multipart upload.", "error");
            throw err; // propagate to outer catch
          });
        const uploadInfoList = initiateResponse.data;
        const BucketName = initiateResponse.data[0].bucketName;

        // Step 2: Prepare request for presigned URLs (batch)
        const filesPayload = uploadInfoList.map((info, i) => ({
          uploadId: info.uploadId,
          filePath: info.filePath,
          partsCount: Math.ceil(sanitizedFiles[i].file.size / chunkSize),
        }));

        let presignedRes;
        await request
          .post(
            URLS.getSignedUrl,
            { files: filesPayload, BucketName },
            {
              "x-temp-token": temptoken,
            },
          )
          .then((res) => {
            presignedRes = res;
          })
          .catch((err) => {
            setUploadProgress({});
            setUploadStats({ total: 0, completed: 0, inProgress: 0 });
            showMessage("Failed to upload file.", "error");
            throw err;
          });

        const presignedData = presignedRes.data;

        // Step 3: Create task queue
        const taskQueue = [];
        const partsMap = {}; // filePath -> { uploadId, parts, totalParts, completedParts, lock }
        const completePromises = [];

        for (let i = 0; i < sanitizedFiles.length; i++) {
          const { file, sanitizedName } = sanitizedFiles[i];
          const baseFileName = sanitizedName.split(".")[0];

          const { filePath, uploadId } = uploadInfoList[i];
          const { presignedUrls } = presignedData[baseFileName];
          partsMap[filePath] = {
            uploadId,
            parts: [],
            totalParts: presignedUrls.length,
            completedParts: 0,
            lock: false,
            filename: sanitizedName,
          };

          for (
            let partIndex = 0;
            partIndex < presignedUrls.length;
            partIndex++
          ) {
            const partNumber = partIndex + 1;
            const start = partIndex * chunkSize;
            const end = Math.min(start + chunkSize, file.size);
            const blob = file.slice(start, end);
            const url = presignedUrls[partIndex].url;
            taskQueue.push(async () => {
              const fileData = partsMap[filePath];
              try {
                const response = await axios.put(url, blob, {
                  headers: { "Content-Type": "application/octet-stream" },
                });
                const etag = response.headers.etag.replace(/"/g, "");
                fileData.parts.push({ partNumber: partNumber, ETag: etag });
                fileData.completedParts++;

                const percent = Math.round(
                  (fileData.completedParts / fileData.totalParts) * 100,
                );
                setUploadProgress((prev) => ({
                  ...prev,
                  [fileData.filename]: percent,
                }));
              } catch (err) {
                console.error(
                  `Skipped part ${partNumber} of ${file.name}: ${err.message}`,
                );
              }

              // Check if file upload is complete
              if (
                fileData.completedParts === fileData.totalParts &&
                !fileData.lock
              ) {
                fileData.lock = true;
                const completePromise = request
                  .post(
                    URLS.completeUpload,
                    {
                      uploadId: fileData.uploadId,
                      filePath,
                      parts: fileData.parts.sort(
                        (a, b) => a.PartNumber - b.PartNumber,
                      ),
                      bucketName: BucketName,
                    },
                    {
                      "x-temp-token": temptoken,
                    },
                  )
                  .then(() => {
                    setUploadStats((prev) => ({
                      ...prev,
                      completed: prev.completed + 1,
                      inProgress: prev.inProgress - 1,
                    }));
                  });
                completePromises.push(completePromise);
              }
            });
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
        };

        await runConcurrentUploads(taskQueue, MAX_PARALLEL_UPLOADS);

        // Step 5: Wait for all completeUpload calls to finish
        await Promise.all(completePromises);

        setTimeout(() => {
          setUploadStats({ total: 0, completed: 0, inProgress: 0 });
          setUploadProgress({});
        }, 2000);
        showMessage("All files uploaded successfully!", "success");
      } catch (error) {
        if (error.status === 413) {
          showMessage(
            error.error || "Upload size exceeds your storage limit.",
            "error",
          );
          return;
        } else if (error.status === 404) {
          showMessage(error.error || "Multipart upload failed.", "error");
          return;
        } else if (error.status === 409) {
          showMessage(error.error || "Duplicate image found.", "error");
          return;
        } else {
          showMessage("Multipart upload failed.", "error");
        }
      }
    };

    async function sha256File(file) {
        const chunkSize = 1024 * 1024; // 1MB
        const start = await file.slice(0, chunkSize).arrayBuffer();
        const end = await file.slice(file.size - chunkSize, file.size).arrayBuffer();
        const combined = new Uint8Array(start.byteLength + end.byteLength);
        combined.set(new Uint8Array(start), 0);
        combined.set(new Uint8Array(end), start.byteLength);

        const hashBuffer = await crypto.subtle.digest("SHA-256", combined);

        return [...new Uint8Array(hashBuffer)]
            .map(b => b.toString(16).padStart(2, "0"))
            .join("") + "_" + file.size;
    }

    const HASH_BATCH_SIZE = 100; // Process 100 files at a time

    const sha256FileBatch = async (files) => {
        const results = [];
        for (let i = 0; i < files.length; i += HASH_BATCH_SIZE) {
            const batch = files.slice(i, i + HASH_BATCH_SIZE);
            const batchResults = await Promise.all(
                batch.map(async (file) => {
                    const sha256Hash = await sha256File(file);
                    file.sha256Hash = sha256Hash;
                    return file;
                })
            );
            results.push(...batchResults);
        }
        return results;
    };

    const handleUpload = async (e) => {
      const input = e.target;
      const files = Array.from(e.target.files);

      if (!files.length) {
        showMessage("Please select files.", "error");
        return;
      }
      const currentAlbumId = isAlbum ? albumId : selectedAlbum.album_id;
      const currentEventId = isAlbum ? uuidValue : eventId;

      if (!currentAlbumId || !currentEventId) {
        showMessage("Missing album or event.", "error");
        return;
      }
      const filesWithHash = await sha256FileBatch(files);

      let updatedFiles = filesWithHash;
      setPendingFiles(updatedFiles);
      const sha256List = updatedFiles.map(file => file.sha256Hash);

      try {
        const request = new HttpRequests();
        const duplicateCheckRes = await request.post(
          URLS.duplicateImageCheck(currentAlbumId),
          { sha256List },
          { "x-temp-token": temptoken },
        );

        const { hasDuplicates, duplicates } = duplicateCheckRes.data;

        if (hasDuplicates) {
          setDuplicateHashes(duplicates.map(item => item.sha256_hash));
          const duplicateHashSet = new Set(duplicates.map(d => d.sha256_hash));
          const duplicateImagesNames = updatedFiles
            .filter(file => duplicateHashSet.has(file.sha256Hash))
            .map(file => file.name);
          setDuplicateImages(duplicateImagesNames);
          setDuplicateImageModal(true);
          return;
        }

        // Start Upload
        await handleMutipartUpload(
          updatedFiles,
          currentAlbumId,
          currentEventId,
        );
      } catch (err) {
        showMessage("Duplicate check failed.", "error");
      } finally {
        input.value = null;
      }
    };

    const handleProceedDuplicate = async () => {
      setDuplicateImageModal(false);
      try {
        const currentAlbumId = isAlbum ? albumId : selectedAlbum.album_id;
        const currentEventId = isAlbum ? uuidValue : eventId;

        // Remove duplicates using hash
        const filteredFiles = pendingFiles.filter(
          (file) =>
            file?.sha256Hash && !duplicateHashes.includes(file.sha256Hash),
        );

        if (filteredFiles.length === 0) {
          showMessage("No files left to upload.", "error");
          return;
        }

        await handleMutipartUpload(
          filteredFiles,
          currentAlbumId,
          currentEventId,
        );
        setDuplicateImageModal(false);
        setPendingFiles([]);
        setDuplicateImages([]);
        setDuplicateHashes([]);
      } catch (err) {
        showMessage("Upload failed.", "error");
      }
    };

    const handleCancelDuplicate = () => {
        setDuplicateImageModal(false);
        setPendingFiles([]);
        setDuplicateImages([]);
        setDuplicateHashes([]);
    };

    const handleDeleteImage = async () => {
        issetloading(true);
        try {
            const request = new HttpRequests();
            const response = await request.post(URLS.deleteImage, { imageUrl: imageToDelete }, {
                "x-temp-token": temptoken
            });
            if (response.status === 200) {
                showMessage("Image deleted successfully", "success");
                setMatchedImages(prev =>
                    prev.filter(img => img.url !== imageToDelete)
                );
                setSelectedImages(prev =>
                    prev.filter(url => url !== imageToDelete)
                );
                setImageToDelete("");
            }
        } catch (err) {
            showMessage("Error deleting image", "error");
            console.log(err);
        } finally {
            issetloading(false);
        }
    }

    const handleDeleteAllImages = async () => {
        if (!selectedImages || selectedImages.length === 0) {
            showMessage("No images selected for deletion", "error");
            return;
        }

        issetloading(true);
        try {
            const request = new HttpRequests();
            const response = await request.post(
                URLS.deleteSelectedImages,
                { imageUrls: selectedImages },
                { "x-temp-token": temptoken }
            );

            if (response.status === 200) {
                showMessage(
                    selectedImages.length > 1
                        ? "Images deleted successfully"
                        : "Image deleted successfully",
                    "success"
                );
                const selectedSet = new Set(selectedImages.map(url => url.trim()));
                setMatchedImages(prev =>
                    prev.filter(img => !selectedSet.has(img.url.trim()))
                );
                setSelectedImages([]);
                setMatchedImages(prev => [...prev]);
            } else {
                showMessage(response.data.message || "Failed to delete images", "error");
            }
        } catch (err) {
            console.error("Delete error:", err);
            showMessage("Error deleting images", "error");
        } finally {
            issetloading(false);
        }
    };

    const handleDeleteClick = () => {
        if (selectedImages.length > 1) {
            handleDeleteAllImages(); 
        } else if (selectedImages.length === 1) {
            const selected = selectedImages[0];
            const fullImage = matchedImages.find(img =>
                img.fileName === selected || img.url.includes(selected)
            );

            if (fullImage?.url) {
                setImageToDelete(fullImage.url);
                handleDeleteAllImages();
            } else {
                showMessage("Image URL not found", "error");
            }
        } else {
            handleDeleteImage(); //for single delete in icon 
        }
        setDeleteImageModal(false);
    };

    const handleBlinkImage = async () => {
        issetloading(true);
        setHasSearched(true);
        try {
            const blinkPayload = {
                albumId: albumId
            }
            const request = new HttpRequests();
            const response = await request.post(URLS.blinkImages, blinkPayload, {
                "x-temp-token": temptoken,
            });

            if (response.status === 200) {
                setMatchedImages(response.data.blinkDetectedImages);
                setBlinkUsed(true);
                showMessage(response.message, "success");
            }

        } catch (error) {
            console.error("Error during blink detection:", error);
            showMessage("Something went wrong during blink detection", "error");
        } finally {
            issetloading(false);
        }
    }

    const handleSelectionOfAllImages = () => {
      if (!matchedImages || matchedImages.length === 0) {
        showMessage("No images available", "error");
        return;
      }

      // If already all selected → unselect all
      if (selectedImages.length > 0) {
        setSelectedImages([]);
        return;
      }

      // Otherwise select all
      const allImageUrls = matchedImages.map((img) => img.url.trim());
      setSelectedImages(allImageUrls);
    };

    // Batch the images into groups of 4
    const imageBatches = [];
    let batch = [];
    for (let i = 0; i < matchedImages.slice(0, visibleCount).length; i++) {
        batch.push({ img: matchedImages[i], index: i });
        if (batch.length === 4) {
            imageBatches.push(batch);
            batch = [];
        }
    }
    if (batch.length > 0) {
        imageBatches.push(batch);
    }
    const flattenedImages = imageBatches.flat();

    return (
        <Container maxWidth="lg">
            {isloading && (
                <Loader />
            )}
            <Box textAlign="center" mt={5} px={{ xs: 0, sm: 3 }}>
                {/* App Bar */}
                <AppBar position="static" className="common-appbar" >
                    <Toolbar>
                        <Typography variant="h6" noWrap>
                            {isAlbum
                                ? (data?.album_name ? capitalizeFirst(data.album_name) : 'Album')
                                : (eventData?.event_name ? capitalizeFirst(eventData.event_name) : 'Event')}
                        </Typography>
                        {!isAlbum && !isAttendee && (
                            <Tooltip title="To upload a picture to any album below, simply tap the album icon and follow the prompts to add your image.">
                                <InfoOutlinedIcon color="action" className="common-info-button"  />
                            </Tooltip>
                        )}
                        {!isAccess && (
                            <IconButton
                                color="inherit"
                                onClick={handleNavigateToEvent}
                                className="back-button"
                                style={isAlbum || isAttendee ? { marginLeft: 'auto' } : {}}
                            >
                                <ArrowBackIcon />
                                <Typography variant="body1">Back</Typography>
                            </IconButton>
                        )}
                    </Toolbar>
                </AppBar>

                {/* Button Section */}
                <Box className="upload-actions">
                    <Button
                        variant="contained"
                        component="label"
                        startIcon={<UploadFileIcon />}
                        className="common-button"
                    >
                        Find Me
                        <Tooltip title="Upload your Image to find your matching images.">
                            <InfoOutlinedIcon color="action" className="common-info-icon"  />
                        </Tooltip>
                        <input type="file" ref={fileInputRef} hidden onChange={handleFindMe} />
                    </Button>

                    {!viewAllVisible && (
                        <Button
                            variant="contained"
                            startIcon={<PersonSearchIcon />}
                            onClick={handleViewAllImages}
                            className="common-button"
                        >
                            View All
                            <Tooltip title="View all images from the event.">
                                <InfoOutlinedIcon color="action" className="common-info-icon" />
                            </Tooltip>
                        </Button>
                    )}
                    {(!isAccess && isAlbum && !isAttendee && data && isAlbumWithin60Days(data?.created_at) && !blinkUsed )&& (
                        <Button
                            variant="contained"
                            startIcon={<PersonSearchIcon />}
                            onClick={() => setBlinkModal(true)}
                            className="common-button"
                        >
                            Blink Detect
                            <Tooltip title="Detect and filter blink images from the album." >
                                <InfoOutlinedIcon color="action" className="common-info-icon" />
                            </Tooltip>
                        </Button>
                    )}
                    {matchedImages.length > 0 && (
                        <>
                             <Button
                                variant="contained"
                                component="label"
                                startIcon={<CheckCircleOutlineIcon />}
                                className="common-button"
                                onClick={handleSelectionOfAllImages}
                            >
                                {selectedImages.length > 0 ? "Unselect All" : "Select All"}
                            </Button>

                            <Button
                                variant="contained"
                                startIcon={<DownloadingIcon />}
                                onClick={() => {
                                    if (selectedImages.length === 1) {
                                        downloadSingleImage(selectedImages[0]); 
                                    } else if (selectedImages.length > 1) {
                                        setEmailModalOpen(true); 
                                    }
                                }}
                                disabled={selectedImages.length === 0}
                                className={selectedImages.length ? "common-button" : "disabled"}
                            >
                                Download Selected
                            </Button>
                            {!isAttendee && (!isAccess || viewAllVisible) && (
                                <>
                                    <Button
                                        variant="contained"
                                        color="error"
                                        onClick={() => setDeleteImageModal(true)}
                                        disabled={selectedImages.length === 0}
                                    >
                                        Delete
                                        <Tooltip title="Delete all images from the gallery.">
                                            <InfoOutlinedIcon color="action" className="common-info-icon" />
                                        </Tooltip>
                                    </Button>
                                </>
                            )}
                        </>
                    )}

                    {isAlbum && !isAttendee && (
                        <>
                            <Button
                                variant="contained"
                                component="label"
                                startIcon={<CloudUploadIcon />}
                                className="common-button"
                            >
                                Upload
                                <Tooltip title="Drop your images here to save them.">
                                    <InfoOutlinedIcon className="common-info-icon" />
                                </Tooltip>

                                <input
                                    type="file"
                                    accept="image/*"
                                    ref={fileInputRef}
                                    style={{ display: "none" }}
                                    multiple
                                    onChange={handleUpload}
                                />
                            </Button>
                        </>
                    )}

                    {!isAlbum && (
                        <Box ml="auto" mt='2px'>
                            <IconButton onClick={toggleAlbumVisibility} className="calendar-toggle" >
                                <CalendarViewDayIcon sx={{ fontSize: 22 }} />
                            </IconButton>
                        </Box>
                    )}

                </Box>

                {
                    expanded && !isAlbum && (
                        isAttendee ? (
                            expanded && (
                                <Grid container spacing={3} mt={3}>
                                    {albums.map((album, index) => (
                                        <Grid item key={index} xs={12} sm={6} md={4} lg={3}>
                                            <Card className="album-card">
                                                <PhotoAlbumIcon
                                                    fontSize="large"
                                                    color="primary"
                                                    className="album-icon"
                                                />
                                                <CardContent className="album-card-content">
                                                    <Typography variant="body1" className="album-card-title">
                                                        {album.album_name}
                                                    </Typography>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    ))}
                                </Grid>
                            )
                        ) : (
                            <Grid container spacing={3} mt={3}>
                                {albums.map((album, index) => (
                                    <Grid item key={index} xs={12} sm={6} md={4} lg={3}>
                                        <Card className="album-card album-card-relative" onClick={() => handleAlbumClick(album)} >
                                            <PhotoAlbumIcon
                                                fontSize="large"
                                                color="primary"
                                                className="album-icon"
                                            />
                                            <CardContent className="album-card-content">
                                                <Typography variant="body1" className="album-card-title">
                                                    {album.album_name}
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                ))}
                            </Grid>
                        )
                    )
                }

                {/* Hidden file input */}
                <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef}
                    style={{ display: "none" }}
                    multiple
                    onChange={handleUpload}
                />

                {uploadStats.total > 0 && (
                    <div className="upload-progress">
                        <div className="upload-progress-title">
                            Uploading {uploadStats.total} file{uploadStats.total > 1 ? "s" : ""}
                        </div>
                        <div className="upload-progress-sub">
                            {uploadStats.completed} done | {uploadStats.inProgress} in progress
                        </div>
                        <div className="upload-progress-list">
                            {Object.entries(uploadProgress).map(([fileName, progress]) => (
                                progress < 100 && (
                                    <Box key={fileName} className="file-progress">
                                        <Typography variant="body2" className="file-progress-name">{fileName}</Typography>
                                        <LinearProgress
                                            variant="determinate"
                                            value={progress}
                                            className="file-progress-bar"
                                        />
                                        <Typography variant="caption" className="file-progress-percent">
                                            {progress}%
                                        </Typography>
                                    </Box>
                                )
                            ))}

                        </div>
                    </div>
                )}

                {/* Loader */}
                {
                    matchloader && (
                        <Box className="loader-container">
                            <CircularProgress size={50} sx={{ color: primaryColor }} />
                        </Box>
                    )
                }


                <Box mt={3} mb={3} textAlign="center">
                    <PhotoProvider>
                        {/* <ImageList cols={4} gap={8}> */}
                        <ImageList variant="masonry" cols={4} gap={8}>
                            {hasSearched && flattenedImages.map(({ img, index }) => (
                                <ImageListItem key={index} className="gallery-item"
                                >
                                    <PhotoView
                                        src={`${img.url}?q=hd&v=${version}`}>
                                        <img
                                            src={img.url}
                                            alt={`My Gallery ${index}`}
                                            onLoad={() => setIsImageLoaded((prev) => [...prev, index])}
                                            className="gallery-image"
                                        />
                                    </PhotoView>
                                    {isImageLoaded.includes(index) && (
                                        <>
                                            <Checkbox
                                                checked={selectedImages.includes(img.url)}
                                                onChange={() => handleCheckboxChange(img.url)}
                                                className="gallery-checkbox"
                                            />
                                            {!isAttendee && (
                                                <IconButton
                                                    onClick={() => {
                                                        setImageToDelete(img.url);
                                                        setSingleImageDeleteModal(true);
                                                    }}
                                                    className="delete-icon"
                                                >
                                                    {/* <DeleteOutlineIcon /> */}
                                                    <DeleteOutlineIcon sx={{ color: '#ffff' }} />
                                                </IconButton>
                                            )}
                                        </>
                                    )}
                                </ImageListItem>
                            ))}
                        </ImageList>
                    </PhotoProvider>

                    {visibleCount < matchedImages.length && (
                        <Box m={5}>
                            <Button variant="contained" onClick={() => setVisibleCount((prev) => prev + 40)}>
                                Load More
                            </Button>
                        </Box>
                    )}
                </Box>

                {/* Password modal of attendee page */}
                <Dialog open={passwordModalOpen} disableEscapeKeyDown>
                    <DialogTitle>
                        Please enter password
                    </DialogTitle>
                    <DialogContent>
                        <Box sx={{ minWidth: 280 }}>
                            <TextField
                                label="Password"
                                type="password"
                                fullWidth
                                margin="dense"
                                variant="outlined"
                                value={inputPassword}
                                onChange={(e) => setInputPassword(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleAccess();
                                }}
                                autoFocus
                            />
                        </Box>
                    </DialogContent>
                    <DialogActions>
                        <Button variant="contained" color="primary" onClick={handleAccess} >
                            Submit
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Modal for Email */}
                <Dialog open={emailModalOpen} disableEscapeKeyDown>
                    <DialogTitle>Email ID
                        <IconButton
                            aria-label="close"
                            onClick={() => setEmailModalOpen(false)}
                            sx={{
                                position: 'absolute',
                                right: 8,
                                top: 8,
                                color: (theme) => theme.palette.grey[500],
                            }}
                        >
                            <CloseIcon />
                        </IconButton>
                        <Typography variant="body2" color="text.secondary">
                            Enter your email to receive your download link
                        </Typography>
                    </DialogTitle>
                    <DialogContent>
                        <Box sx={{ minWidth: 300 }}>
                            <TextField
                                label="Email"
                                type="email"
                                fullWidth
                                margin="dense"
                                variant="outlined"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoFocus
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <MailIcon />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Box>
                    </DialogContent>
                    <DialogActions>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={() => {
                                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                                if (!emailRegex.test(email)) {
                                    showMessage("Please enter a valid email address", "error");
                                    return;
                                }
                                handledownloadImage(selectedImages); // Proceed if email is valid
                                setEmailModalOpen(false); // Close the modal
                            }}
                        >
                            Submit
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Confirmation of delete Image */}
                <Dialog open={imageDeleteModal} onClose={() => setDeleteImageModal(false)}>
                    <DialogTitle>Warning</DialogTitle>
                    <DialogContent>
                        <Typography>
                            Deleting {selectedImages.length > 1 ? "these photos" : "this photo"} is permanent and cannot be undone. Continue?
                        </Typography>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setDeleteImageModal(false)} color="primary" variant="outlined">
                            Cancel
                        </Button>
                        <Button
                            onClick={handleDeleteClick}
                            sx={{ color: '#fff' }}
                            color="error"
                            variant="contained"
                        >
                            Delete
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Confirmation of delete Single Image */}
                <Dialog open={singleImageDeleteModal} onClose={() => setSingleImageDeleteModal(false)}>
                    <DialogTitle>Warning</DialogTitle>
                    <DialogContent>
                        <Typography>
                            Deleting this photo is permanent and cannot be undone. Continue?
                        </Typography>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setSingleImageDeleteModal(false)} color="primary" variant="outlined">
                            Cancel
                        </Button>
                        <Button
                            onClick={() => {
                                handleDeleteImage();
                                setSingleImageDeleteModal(false);
                            }}
                            sx={{ color: '#fff' }}
                            color="error"
                            variant="contained"
                        >
                            Delete
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Confirmation of Blink Image */}
                <Dialog open={blinkModal} onClose={() => setBlinkModal(false)}>
                    <DialogTitle>Blink Confirmation</DialogTitle>
                    <DialogContent>
                        <Typography>
                            Blink Detect can only be used one time per album.
                        </Typography>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setBlinkModal(false)} color="error" variant="outlined">
                            Cancel
                        </Button>
                        <Button
                            onClick={() => {
                                handleBlinkImage();
                                setBlinkModal(false);
                            }}
                            sx={{ color: '#fff',
                                backgroundColor: '#0a475e',
                             }}
                            variant="contained"
                        >
                            Continue
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Confirmation of duplicate images */}
                <Dialog open={duplicateImageModal} onClose={() => setDuplicateImageModal(false)} maxWidth="sm" fullWidth>
                  <DialogTitle>Duplicate Images Detected</DialogTitle>

                  <DialogContent dividers>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                      {duplicateImages.length} duplicate image{duplicateImages.length !== 1 ? 's' : ''} were found and will be skipped.
                      <br /> Continue uploading the rest?
                    </Typography>

                    <List
                      dense
                      sx={{
                        maxHeight: 300,
                        overflowY: "auto",
                        border: "1px solid #eee",
                        borderRadius: 1,
                      }}
                    >
                      {duplicateImages.map((name, index) => (
                        <ListItem key={index} divider>
                          <ListItemText primary={name} />
                        </ListItem>
                      ))}
                    </List>
                  </DialogContent>

                  <DialogActions>
                    <Button onClick={handleCancelDuplicate} color="error" variant="outlined">
                      Cancel
                    </Button>
                    <Button onClick={isAllDuplicate ? handleCancelDuplicate :handleProceedDuplicate} color="primary" variant="contained">
                      {isAllDuplicate ? 'OK' : 'Continue'}
                    </Button>
                  </DialogActions>
                </Dialog>

            </Box>
        </Container >
    );
};

export default CommonPage;











