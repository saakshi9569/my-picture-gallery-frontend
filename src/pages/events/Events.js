import React, { useEffect, useState, useContext, useRef } from "react";
import {
    Accordion, AccordionSummary, AccordionDetails, Typography, CardContent, Avatar,
    CircularProgress, Box, Button, Dialog, DialogTitle, DialogContent, TextField,
    DialogActions, Modal, Grid, IconButton, DialogContentText, InputAdornment, Tooltip,Switch
} from "@mui/material";
import {
    ExpandMoreIcon,
    VisibilityIcon,
    VisibilityOffIcon,
    CloseIcon,
    AddIcon,
    EditIcon,
    DeleteIcon,
    QrCodeIcon,
    QrCode2Icon,
    PhotoAlbumIcon,
} from "../../utils/icons";
import URLS from "../../utils/constant";
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import HttpRequests from "../../utils/HttpRequests";
import Loader from "../../components/Loader/loader";
import { SnackbarContext } from "../../context/SnackbarProvider";
import { useNavigate } from 'react-router-dom';

const PRIVACY_MODE_TOOLTIP =
    "Privacy mode will disable view all option for Attendees, though you can still disable it";

const Events = () => {
    const navigate = useNavigate();
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState("");
    const [open, setOpen] = useState(false);
    const [openAlbum, setOpenAlbum] = useState(false);
    const [update, setUpdate] = useState(false);
    const [eventName, setEventName] = useState("");
    const [albumName, setAlbumName] = useState("");
    const [eventDate, setEventDate] = useState("");
    const [attendeePassword, setAttendeePassword] = useState("");
    const [photographerPassword, setPhotographerPassword] = useState("");
    const [eventNameUpdate, setEventNameUpdate] = useState("");
    const [eventDateUpdate, setEventDateUpdate] = useState("");
    const [updateAttendeePassword, setupdateAttendeePassword] = useState("");
    const [updatePhotographerPassword, setupdatePhotographerPassword] = useState("");
    const [showPhotographerPassword, setShowPhotographerPassword] = useState(false);
    const [showAttendeePassword, setShowAttendeePassword] = useState(false);
    const [openDialog, setOpenDialog] = useState(false);
    const [events, setEvents] = useState([]);
    const [loading, setloading] = useState(false);
    const [isloading, issetloading] = useState(false);
    const [error, setError] = useState(null);
    const [errors, setErrors] = useState(null);
    const [selectedEventId, setSelectedEventId] = useState(null);
    const [selectEventId, setSelectEventId] = useState(null);
    const [qrEventId, setQrEventId] = useState(null);
    const [qrEventUpload, setQrEventUpload] = useState(null);
    const [qrcodeUrl, setQrCodeUrl] = useState(null);
    const [openQr, setOpenQr] = useState(false);
    const [qrCodeUpload, setQrCodeUpload] = useState(null);
    const [openQrModal, setOpenQrModal] = useState(false);
    const [eventId, seteventId] = useState(null);
    const [albumsByEventId, setAlbumsByEventId] = useState({});
    const [openModal, setOpenModal] = useState(false);
    const [albumToDelete, setAlbumToDelete] = useState(null);
    const [deleteError, setDeleteError] = useState("");
    const [limitError, setLimitError] = useState(null);
    const [limitErrorModal, setlimitErrorModal] = useState(false);
    const { showMessage } = useContext(SnackbarContext);
    const [albumQrCodeUrl, setAlbumQrCodeUrl] = useState(null);
    const [qrModalOpen, setQrModalOpen] = useState(false);
    const [qrCodeType, setQrCodeType] = useState(null);
    const [qrAlbumId, setQrAlbumId] = useState(null);
    const [selectAlbumId, setSelectAlbumId] = useState(null);
    const [albumList, setAlbumList] = useState(null);
    const [openAlbumModal, setAlbumModal] = useState(false);
    const [expandedEventId, setExpandedEventId] = useState(false);
    const [name, setName] = useState(null);
    const [enabled, setEnabled] = useState(false);
    const [createEventGlobalWatermark, setCreateEventGlobalWatermark] = useState(false);
    const [viewAllStatus, setViewAllStatus] = useState(false);
    const [enablePhotobooth, toggleEnablePhotobooth] = useState(false);
    const [privacyMode, setPrivacyMode] = useState(false);
    const [showPrivacyModeTooltip, setShowPrivacyModeTooltip] = useState(false);
    const privacyTooltipTimeoutRef = useRef(null);

    const [userCurrrentSubscription, setUserCurrrentSubscription] = useState({});

    useEffect(() => {
        eventsList();
        getUserCurrentSubscription();

        return () => {
            if (privacyTooltipTimeoutRef.current) {
                clearTimeout(privacyTooltipTimeoutRef.current);
            }
        };
    }, []);

    useEffect(() => {
        if (open) {
            setEnabled(createEventGlobalWatermark);
        }
    }, [open, createEventGlobalWatermark]);

    const clearEvent = () => {
        setEventName('');
        setEventDate('');
        setAttendeePassword('');
        setPhotographerPassword('');
        setErrors('');
        setLimitError('');
        setShowAttendeePassword(false);
        setShowPhotographerPassword(false);
        setEnabled(false);
        setViewAllStatus(false);
    };

    const dismissPrivacyModeTooltip = () => {
        setShowPrivacyModeTooltip(false);
        if (privacyTooltipTimeoutRef.current) {
            clearTimeout(privacyTooltipTimeoutRef.current);
            privacyTooltipTimeoutRef.current = null;
        }
    };

    const handlePhotoboothChange = (checked) => {
        toggleEnablePhotobooth(checked);
        if (checked) {
            setPrivacyMode(true);
            setShowPrivacyModeTooltip(true);
            if (privacyTooltipTimeoutRef.current) {
                clearTimeout(privacyTooltipTimeoutRef.current);
            }
            privacyTooltipTimeoutRef.current = setTimeout(() => {
                setShowPrivacyModeTooltip(false);
                privacyTooltipTimeoutRef.current = null;
            }, 3000);
        } else {
            dismissPrivacyModeTooltip();
        }
    };

    const getUserCurrentSubscription = async () => {
        const request = new HttpRequests();
        const response = await request.get(URLS.checkSubscription);

        if (response.success) {
            setUserCurrrentSubscription(response.data);
        }
    }

    const clearAlbum = () => {
        setAlbumName('');
        setAttendeePassword('');
        setPhotographerPassword('');
        setErrors('');
        setLimitError('');
        setShowAttendeePassword(false);
        setShowPhotographerPassword(false);
        toggleEnablePhotobooth(false);
        setPrivacyMode(false);
        dismissPrivacyModeTooltip();
    };

    const eventsList = async () => {
        setloading(true);
        try {
            const request = new HttpRequests();
            const response = await request.get(URLS.listEvents);
            if (response.status === 200 && response.data.events) {
                setEvents(response.data.events);
                setCreateEventGlobalWatermark(response.data.eventWatermarkStatus === "enable")
                setError(null);
            } else {
                setEvents([]);
                setError("No events found");
            }
        } catch (err) {
            setEvents([]);
            setError("Failed to load events");
        } finally {
            setloading(false);
        }

    };

    const createEvents = async () => {
        issetloading(true);
        setErrors('');
        try {
            if (!eventName || !eventDate || !attendeePassword || !photographerPassword) {
                setErrors("All the fields are required");
                // setloading(false);
                // return;
            }
            const requestBody = {
                event_name: eventName,
                event_date: eventDate,
                attendee_pass: attendeePassword,
                photographer_pass: photographerPassword,
                watermark_status: enabled ? 'enable' : 'not_enable',
                viewall_status: viewAllStatus ? 'enable' : 'disable'
            }
            const request = new HttpRequests();
            const response = await request.post(URLS.createEvent, requestBody);
            console.log(response.status)
            if (response.status === 200) {
                setOpen(false);
                eventsList();
                showMessage("Event created successfully!", "success");
                setEventName('')
                setEventDate('')
                setAttendeePassword('')
                setPhotographerPassword('')
                setShowAttendeePassword(false);
                setShowPhotographerPassword(false);
                setEnabled(false);
                setViewAllStatus(false);
            } else {
                console.error("Something went wrong:", response);
            }
        } catch (error) {
            console.error("Error:", error);
            if (error.status === 403) {
                setLimitError(error.message);
                setlimitErrorModal(true);
            } else if (error.status === 400) {
                setErrors(error.error);
            } else {
                setErrors(error.message || error.errors[0].msg);
            }
            // showMessage("Failed to create event.", "error");
        } finally {
            issetloading(false);
        }
    }

    const createAlbums = async () => {
        issetloading(true);
        setErrors('');
        try {
            if (!albumName || !attendeePassword || !photographerPassword) {
                setErrors("All the fields are required.");
                return;
            }
            const requestBody = {
                eventId: eventId,
                albumName: albumName,
                album_attendees_password: attendeePassword,
                album_photographer_password: photographerPassword,
                privacy_mode: privacyMode
            }
            const request = new HttpRequests();
            const response = await request.post(URLS.createAlbum, requestBody);
            if (response.status === 200) {
                setOpenAlbum(false)
                clearAlbum();
                showMessage("Album created successfully!", "success");
                getAlbumList(eventId);
            } else {
                console.error("Something went wrong:", response);
            }
        } catch (error) {
            console.error("Error:", error);
            if (error.status === 403) {
                setLimitError(error.message);
                setlimitErrorModal(true);
            } else if (error.status === 400) {
                setErrors(error.error);
            } else {
                setErrors(error.message);
                showMessage("Something went wrong while creating the album.", "errors");
            }
        } finally {
            issetloading(false);
        }
    }

    const handleDeleteClick = (eventId) => {
        setSelectedEventId(eventId);
        setOpenDialog(true);
    };

    const handleConfirmDelete = async () => {
        if (selectedEventId) {
            await deleteEventAPI(selectedEventId);
            // setOpenDialog(false);
        } else {
            console.error("No event ID selected for deletion");
        }
    };

    const deleteEventAPI = async (eventId) => {
        issetloading(true)
        try {
            const request = new HttpRequests();
            const response = await request.delete(URLS.deleteEvent(eventId));
            if (response.status === 200) {
                eventsList();
                setOpenDialog(false);
                showMessage("Event deleted successfully");
            }
        } catch (error) {
            console.error("Error deleting event:", error);
        } finally {
            issetloading(false);
        }
    };

    const handleModifyClick = (eventId) => {
        const variable = events.find(e => e.id === eventId);
        if (variable) {
            setSelectEventId(eventId);
            setEventNameUpdate(variable.event_name);
            setEventDateUpdate(variable.event_date.split("T")[0]);
            setupdateAttendeePassword(variable.attendee_pass);
            setupdatePhotographerPassword(variable.photographer_pass);
            setEnabled(variable.watermark_status === 'enable');
            setViewAllStatus(variable.viewall_status === 'enable');
            setUpdate(true);
        }
    }

    const handleEditClick = (albumId) => {
        const selectedAlbum = albumList.find((a) => a.album_id === albumId);
        if (selectedAlbum) {
            setSelectAlbumId(albumId);
            setAlbumName(selectedAlbum.album_name);
            setupdateAttendeePassword(selectedAlbum.album_attendees_password);
            setupdatePhotographerPassword(selectedAlbum.album_photographer_password);
            toggleEnablePhotobooth(selectedAlbum.is_photobooth_album);
            setPrivacyMode(!!selectedAlbum.privacy_mode);
            setAlbumModal(true);
        }
    };

    const modifyAlbumAPI = async () => {
        issetloading(true);
        try {
            if (!selectAlbumId?.trim() || !albumName?.trim() ||
                !updateAttendeePassword?.trim() || !updatePhotographerPassword?.trim()) {
                setErrors("All fields are required.");
                return;
            }
            const modifyBody = {
                albumId: selectAlbumId,
                albumName: albumName,
                album_attendees_password: updateAttendeePassword,
                album_photographer_password: updatePhotographerPassword,
                is_photobooth_album: enablePhotobooth,
                privacy_mode: privacyMode
            }
            const request = new HttpRequests();
            const response = await request.put(URLS.modifyAlbum, modifyBody);
            if (response.status === 200) {
                getAlbumList(expandedEventId);
                setErrors(null);
                setShowAttendeePassword(false);
                setShowPhotographerPassword(false);
                setAlbumModal(false);
                toggleEnablePhotobooth(false);
                setPrivacyMode(false);
                dismissPrivacyModeTooltip();
                showMessage(response.message, "success");
            } else {
                console.error("Something went wrong:", response);
            }
        } catch (error) {
            console.error("Error:", error);
            if (error.status === 400) {
                setErrors(error.error);
            } else {
                setErrors("Failed to update album.");
            }
        } finally {
            issetloading(false);
        }
    }

    const handleConfirmUpdate = async () => {
        if (selectEventId) {
            issetloading(true);
            await modifyEventAPI(selectEventId);
            // setUpdate(false);
        } else {
            console.error("No event ID selected for Updation");
        }
    };

    const modifyEventAPI = async (eventId) => {
        if (!eventNameUpdate?.trim() || !eventDateUpdate?.trim() ||
            !updateAttendeePassword?.trim() || !updatePhotographerPassword?.trim()) {
            setErrors("All fields are required.");
            issetloading(false);
            return;
        }
        try {
            const modifyBody = {
                event_name: eventNameUpdate,
                event_date: eventDateUpdate,
                attendee_pass: updateAttendeePassword,
                photographer_pass: updatePhotographerPassword,
                watermark_status: enabled ? 'enable' : 'not_enable',
                viewall_status: viewAllStatus ? 'enable' : 'disable'
            }
            const request = new HttpRequests();
            const response = await request.put(URLS.updateEvent(eventId), modifyBody);
            if (response.status === 200) {
                eventsList();
                setErrors(null);
                setUpdate(false);
                setShowAttendeePassword(false);
                setShowPhotographerPassword(false);
                setEnabled(false);
                showMessage(response.message, "success");
            } else {
                console.error("Something went wrong:", response);
            }
        } catch (error) {
            console.error("Error:", error);
            if (error.status === 400) {
                setErrors(error.error || error.message);
            } else {
                setErrors("Failed to update event.");
            }
        } finally {
            issetloading(false);
        }
    }

    const handleQrCodeForAlbum = async (albumId, userType, albumName) => {
        try {
            const request = new HttpRequests();
            const customUrl = `${URLS.albumQrCodeUrl}`.replace('#userType#', userType).replace('#albumId#', albumId);
            const response = await request.post(URLS.albumQrCode(albumId), { url: customUrl });
            if (response.status === 200 && response.data.qrCodeUrl) {
                setAlbumQrCodeUrl(response.data.qrCodeUrl);
                setQrCodeType(userType);
                setName(albumName);
                setQrAlbumId(albumId);
                setQrModalOpen(true);
            }
        } catch (error) {
            console.error("QR Code generation failed:", error);
        }
    };

    const handleQrCodeClick = async (eventId, eventName) => {
        try {
            const request = new HttpRequests();
            const customUrl = `${URLS.attendeesUrl}`.replace('#eventId#', eventId);
            const response = await request.post(URLS.qrCodegenerate(eventId), { url: customUrl });
            if (response.status === 200 && response.data.qrCodeUrl) {
                setQrEventId(eventId);
                setQrCodeUrl(response.data.qrCodeUrl);
                setName(eventName);
                setOpenQr(true);
            } else {
                console.error("QR code generation failed:", response);
            }
        } catch (error) {
            console.error("Error generating QR code:", error);
        }
    };

    const handleQrCodeClickUpload = async (eventId, eventName) => {
        try {
            const request = new HttpRequests();
            const customUrl = `${URLS.photographerUrl}`.replace('#eventId#', eventId);
            const response = await request.post(URLS.qrCodegenerate(eventId), { url: customUrl });
            if (response.status === 200 && response.data.qrCodeUrl) {
                setQrEventUpload(eventId);
                setQrCodeUpload(response.data.qrCodeUrl);
                setName(eventName);
                setOpenQrModal(true);
            } else {
                console.error("QR code generation failed:", response);
            }
        } catch (error) {
            console.error("Error generating QR code:", error);
        }
    };

    const handleAvatarClick = (eventId) => {
        navigate(`/events/photographer/${eventId}`);
    };

    const handleAlbumClick = (albumId) => {
        navigate(`/album/photographer/${albumId}`);
    };


    const getAlbumList = async (eventId) => {
        if (!eventId) {
            console.error("No eventId provided to fetch albums.");
            return;
        }
        try {
            const request = new HttpRequests();
            const response = await request.get(URLS.getAlbums(eventId));
            if (response.status === 200) {
                setAlbumList(response.data.albums);
                setAlbumsByEventId((prev) => ({
                    ...prev,
                    [eventId]: response.data.albums || [],
                }));
            } else {
                console.error("Failed to fetch albums:", response.data || response.error);
            }
        } catch (error) {
            console.log("Error fetching albums:", error);
        }
    };

    const handleAlbumDelete = async () => {
        if (!albumToDelete) return;
        setDeleteError("");

        try {
            const request = new HttpRequests();
            const response = await request.delete(URLS.deleteAlbum(albumToDelete.album_id));

            if (response.status === 200) {
                showMessage("Album deleted successfully", "success");
                setAlbumsByEventId((prev) => {
                    const updatedAlbums = (prev[albumToDelete.eventId] || []).filter(
                        (a) => a.album_id !== albumToDelete.album_id
                    );

                    return {
                        ...prev,
                        [albumToDelete.eventId]: updatedAlbums,
                    };
                });

                setOpenModal(false);
                setAlbumToDelete(null);
            } else {
                setDeleteError("Failed to delete album. Please try again.");
            }
        } catch (error) {
            console.error("Error deleting album:", error);
            setDeleteError("An error occurred while deleting the album.");
            showMessage("Failed to delete album. Please try again.", "errors");
        }
    };

    const handleCancelAlbumModal = () => {
        setAlbumModal(false);
        setShowAttendeePassword(false);
        setShowPhotographerPassword(false);
        toggleEnablePhotobooth(false);
        setPrivacyMode(false);
        dismissPrivacyModeTooltip();
        setErrors(null);
    };

    const handleCancelEventModal = () => {
        setUpdate(false);
        setErrors(null);
        setShowAttendeePassword(false);
        setShowPhotographerPassword(false);
        setEnabled(false);
    };

    const handleCancelCreateEventModal = () => {
        setOpen(false);
        setErrors(null);
        setShowAttendeePassword(false);
        setShowPhotographerPassword(false);
        setEventName("");
        setEventDate("");
        setAttendeePassword("");
        setPhotographerPassword("");
        setEnabled(false);
    };

    const handleCancelCreateAlbumModal = () => {
        setOpenAlbum(false);                    
        setErrors(null);                        
        setShowAttendeePassword(false);         
        setShowPhotographerPassword(false);    
        setAlbumName("");                       
        setAttendeePassword("");                
        setPhotographerPassword("");
        toggleEnablePhotobooth(false);
        setPrivacyMode(false);
        dismissPrivacyModeTooltip();
    };

    const getEventStatus = (dateStr) => {
        const eventDate = new Date(dateStr);
        const today = new Date();

        // normalize YYYY-MM-DD
        const eventDay = eventDate.toISOString().split("T")[0];
        const todayDay = today.toISOString().split("T")[0];

        // tomorrow
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);
        const tomorrowDay = tomorrow.toISOString().split("T")[0];

        if (eventDay < todayDay) return "Passed";
        if (eventDay === todayDay) return "Today";
        if (eventDay === tomorrowDay) return "Tomorrow";
        return "Upcoming";
    };

    return (
        <>
            {isloading && (
                <Loader />
            )}

            <Box sx={{
                px: { xs: 2, sm: 3, md: 4 },
                py: { xs: 2, sm: 3 },
                maxWidth: "100%",
                width: { xs: "100%", sm: "90%", md: "900px" },
                margin: "0 auto",
            }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Typography variant="h4" gutterBottom>
                        Events
                    </Typography>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => { clearEvent(); setOpen(true) }}
                        sx={{ backgroundColor: "#0a475e" }}
                    >
                        Add Event
                    </Button>
                </div>

                {loading && (
                    <Box display="flex" justifyContent="center" alignItems="center" height="50vh">
                        <CircularProgress />
                    </Box>
                )}

                {error && (
                    <Typography color="error" textAlign="center">{error}</Typography>
                )}

                {!loading && !error && events.length > 0 &&
                    (events.map((event) => {
                        const isExpired = !event.id;
                        const accordionContent = (
                            <Accordion
                                expanded={!isExpired && expandedEventId === event.id}
                                onChange={(e, isExpanded) => {
                                    if (!isExpired) {
                                        setExpandedEventId(isExpanded ? event.id : false);
                                        getAlbumList(event.id);
                                    }
                                }}
                                sx={{
                                    backgroundColor: 'white',
                                    color: isExpired ? 'text.disabled' : 'inherit',
                                    cursor: isExpired ? 'not-allowed' : 'pointer',
                                }}
                            >
                                <AccordionSummary expandIcon={<ExpandMoreIcon />} >
                                    <IconButton onClick={() => handleAvatarClick(event.id)} disabled={isExpired} sx={{ p: 0, '&:hover': { backgroundColor: 'transparent' } }}>
                                        <Avatar sx={{ bgcolor: isExpired ? 'grey.400' : '#0a475e', marginRight: 2 }}>
                                            <VisibilityIcon fontSize="small" />
                                        </Avatar>
                                    </IconButton>
                                    <Typography  disabled={isExpired} variant="h6">{event.event_name}</Typography>
                                    <Box sx={{ display: "flex", alignItems: "center", ml: "auto", gap: 1 }}>
                                        <div onClick={(e) => { e.stopPropagation(); !isExpired && handleQrCodeClick(event.id, event.event_name); }} style={{ cursor: "pointer" }}>
                                            <QrCodeIcon color={isExpired ? "disabled" : "action"} />
                                        </div>
                                        <div onClick={(e) => { e.stopPropagation(); !isExpired && handleQrCodeClickUpload(event.id, event.event_name); }} style={{ cursor: "pointer" }}>
                                            <QrCode2Icon sx={{ color: isExpired ? 'grey' : '#0a475e' }} />
                                        </div>
                                        <div onClick={(e) => { e.stopPropagation(); !isExpired && handleModifyClick(event.id); }} style={{ cursor: "pointer" }}>
                                            <EditIcon sx={{ color: isExpired ? "disabled" : '#0a475e' }} />
                                        </div>
                                        <div onClick={(e) => { e.stopPropagation(); !isExpired && handleDeleteClick(event.id); }} style={{ cursor: "pointer" }}>
                                            <DeleteIcon color={isExpired ? "disabled" : "error"} />
                                        </div>
                                    </Box>

                                </AccordionSummary>
                                <AccordionDetails>
                                    <CardContent>
                                        <Box display="flex" justifyContent="space-between" alignItems="center">
                                            {/* Left Side: Event Details */}
                                            <Box>
                                                <Typography variant="body1">
                                                    <strong>Date:</strong> {event.event_date.split("T")[0]}
                                                </Typography>
                                                <Typography variant="body2">
                                                    <strong>Status:</strong> {getEventStatus(event.event_date)}
                                                </Typography>
                                            </Box>

                                            {/* Right Side: Add Album Button */}
                                            <Button
                                                variant="contained"
                                                startIcon={<AddIcon />}
                                                onClick={() => { clearAlbum(); setOpenAlbum(true); seteventId(event.id) }}
                                                sx={{ backgroundColor: "#0a475e" }}
                                            >
                                                Add Album
                                            </Button>
                                        </Box>
                                        {/* Album List in Folder Style */}
                                        <Box mt={2}>
                                            <Typography variant="h6">Albums</Typography>
                                            {albumsByEventId[event.id]?.length > 0 ? (
                                                <Grid container spacing={2} mt={1}>
                                                    {albumsByEventId[event.id].map((album) => (
                                                        <Button
                                                            key={album.id}
                                                            variant="outlined"
                                                            style={{ padding: '5px 10px', margin: '5px 5px', display: 'flex', alignItems: 'center', gap: '8px', color: "#0a475e" }}
                                                        >

                                                            <IconButton onClick={() => handleAlbumClick(album.album_id)} style={{ padding: 0 }}>
                                                                <PhotoAlbumIcon sx={{ fontSize: 20, color: "#0a475e" }} />
                                                            </IconButton>

                                                            <Typography onClick={() => handleAlbumClick(album.album_id)} variant="body2" sx={{ mt: 0, color: "#0a475e" }}>
                                                                {album.album_name}
                                                            </Typography>

                                                            <Box
                                                                sx={{
                                                                    width: 22,
                                                                    height: 22,
                                                                    borderRadius: '50%',
                                                                    backgroundColor: '#0a475e',
                                                                    color: 'white',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    fontWeight: 'bold',
                                                                    fontSize: 10,
                                                                }}
                                                            >
                                                                {album.image_count ?? 0}
                                                            </Box>

                                                            <Box>
                                                                <IconButton onClick={(e) => { e.stopPropagation(); handleQrCodeForAlbum(album.album_id, "attendees", album.album_name); }} sx={{ padding: '2px' }}>
                                                                    <QrCodeIcon color="action" />
                                                                </IconButton>

                                                                <IconButton onClick={(e) => { e.stopPropagation(); handleQrCodeForAlbum(album.album_id, "photographer", album.album_name); }} sx={{ padding: '2px' }}>
                                                                    <QrCode2Icon sx={{ color: "#0a475e" }} />
                                                                </IconButton>

                                                                <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleEditClick(album.album_id); }} sx={{ padding: '3px' }}>
                                                                    <EditIcon sx={{ color: "#0a475e" }} fontSize="small" />
                                                                </IconButton>

                                                                <IconButton
                                                                    color="error"
                                                                    size="small"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setAlbumToDelete({ ...album, eventId: event.id });
                                                                        setOpenModal(true);
                                                                    }}
                                                                    sx={{ padding: '3px' }}
                                                                >
                                                                    <DeleteIcon fontSize="small" />
                                                                </IconButton>
                                                            </Box>

                                                        </Button>
                                                    ))}
                                                </Grid>
                                            ) : (
                                                <Typography variant="body2" color="textSecondary">
                                                    No albums available.
                                                </Typography>
                                            )}
                                        </Box>

                                    </CardContent>
                                </AccordionDetails>
                            </Accordion>
                        );
                        return isExpired ? (
                            <Tooltip key={`tooltip-${event.event_name}`} title="This event is expired" arrow>
                                <Box>{accordionContent}</Box>
                            </Tooltip>
                        ) : (
                            accordionContent
                        );
                    }))
                }
                {!loading && !error && events.length === 0 && (
                    <Typography textAlign="center">No events found</Typography>
                )}

                {/* Modal for Adding Event */}
                <Dialog open={open} onClose={() => setOpen(false)}>
                    <DialogTitle>Add Event</DialogTitle>
                    <DialogContent>
                        <>
                            <TextField
                                label="Event Name"
                                fullWidth
                                margin="dense"
                                value={eventName}
                                onChange={(e) => setEventName(e.target.value)}
                                required
                            />
                            <TextField
                                label="Event Date"
                                type="date"
                                fullWidth
                                margin="dense"
                                InputLabelProps={{ shrink: true }}
                                value={eventDate}
                                onChange={(e) => setEventDate(e.target.value)}
                                required
                            />
                            <TextField
                                label="Photographer Password"
                                fullWidth
                                margin="dense"
                                type={showPhotographerPassword ? 'text' : 'password'}
                                value={photographerPassword}
                                onChange={(e) => setPhotographerPassword(e.target.value)}
                                required
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton onClick={() => setShowPhotographerPassword((prev) => !prev)} edge="end">
                                                {showPhotographerPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />
                            <TextField
                                label="Attendee Password"
                                fullWidth
                                margin="dense"
                                type={showAttendeePassword ? 'text' : 'password'}
                                value={attendeePassword}
                                onChange={(e) => setAttendeePassword(e.target.value)}
                                required
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton onClick={() => setShowAttendeePassword((prev) => !prev)} edge="end">
                                                {showAttendeePassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />
                            <Box display="flex" alignItems={{ xs: "flex-start", sm: "center" }} justifyContent="space-between" width="100%"  flexDirection={{ xs: "column", sm: "row" }}>
                                <Box display="flex" alignItems="center" gap={1}>
                                    <Typography variant="body2"><strong>Watermark Status</strong></Typography>
                                    <Switch
                                        checked={enabled}
                                        onChange={(e) => setEnabled(e.target.checked)}
                                    />
                                </Box>
                                <Box display="flex" alignItems="center" gap={1}>
                                    <Typography variant="body2"><strong>Guest Privacy</strong></Typography>
                                    <Switch
                                        checked={viewAllStatus}
                                        onChange={(e) => setViewAllStatus(e.target.checked)}
                                    />
                                </Box>
                            </Box>
                        </>
                    </DialogContent>
                    {errors && (
                        <p style={{ color: 'red', marginTop: 0, marginBottom: '10px', textAlign: 'center' }}>
                            {errors}
                        </p>
                    )}
                    <DialogActions>
                        <Button onClick={handleCancelCreateEventModal} color="error" disabled={isloading} variant="outlined">
                            Cancel
                        </Button>
                        <Button onClick={createEvents} sx={{ backgroundColor: "#0a475e" }} variant="contained" disabled={isloading}>
                            Add
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* <DialogContent > //apply dividers line on above and down */}
                {/* Modal for Updating Album */}
                <Dialog open={openAlbumModal} onClose={() => setAlbumModal(false)} >
                    <DialogTitle>Modify Album </DialogTitle>
                    <DialogContent >
                        <TextField
                            label="Album Name"
                            fullWidth
                            margin="dense"
                            value={albumName}
                            onChange={(e) => setAlbumName(e.target.value)}
                            required
                        />
                        <TextField
                            label="Photographer Password"
                            fullWidth
                            margin="dense"
                            type={showPhotographerPassword ? 'text' : 'password'}
                            value={updatePhotographerPassword}
                            onChange={(e) => setupdatePhotographerPassword(e.target.value)}
                            required
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton onClick={() => setShowPhotographerPassword(prev => !prev)} edge="end">
                                            {showPhotographerPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                        </IconButton>
                                    </InputAdornment>
                                )
                            }}
                        />

                        <TextField
                            label="Attendee Password"
                            fullWidth
                            margin="dense"
                            type={showAttendeePassword ? 'text' : 'password'}
                            value={updateAttendeePassword}
                            onChange={(e) => setupdateAttendeePassword(e.target.value)}
                            required
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton onClick={() => setShowAttendeePassword(prev => !prev)} edge="end">
                                            {showAttendeePassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                        </IconButton>
                                    </InputAdornment>
                                )
                            }}
                        />

                        <Box display="flex" alignItems={{ xs: "flex-start", sm: "center" }} justifyContent="space-between" width="100%" flexDirection={{ xs: "column", sm: "row" }} gap={2}>
                            {userCurrrentSubscription?.subscriptionDetails?.enable_photobooth_slots && (
                                <>
                                    <Box display="flex" alignItems="center" gap={1}>
                                        <Typography variant="body2"><strong>Enable Photobooth</strong></Typography>
                                        <Switch
                                            checked={enablePhotobooth}
                                            onChange={(e) => handlePhotoboothChange(e.target.checked)}
                                        />
                                    </Box>
                                    <Tooltip
                                        title={PRIVACY_MODE_TOOLTIP}
                                        open={showPrivacyModeTooltip}
                                        arrow
                                        placement="top"
                                        disableHoverListener
                                        disableFocusListener
                                        disableTouchListener
                                    >
                                        <Box display="flex" alignItems="center" gap={1}>
                                            <Typography variant="body2"><strong>Privacy Mode</strong></Typography>
                                            <Switch
                                                checked={privacyMode}
                                                onChange={(e) => setPrivacyMode(e.target.checked)}
                                            />
                                        </Box>
                                    </Tooltip>
                                </>
                            )}
                        </Box>
                </DialogContent>
                {errors && (
                    <p style={{ color: 'red', marginTop: 0, marginBottom: '10px', textAlign: 'center' }}>
                        {errors}
                    </p>
                )}
                <DialogActions>
                    <Button onClick={handleCancelAlbumModal} color="error" variant="outlined">
                            Cancel
                        </Button>
                        <Button onClick={modifyAlbumAPI} sx={{ backgroundColor: "#0a475e" }} variant="contained">
                            Modify
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Modal for Updating Event */}
                <Dialog open={update} onClose={() => setUpdate(false)}>
                    <DialogTitle>Modify Event</DialogTitle>
                    <DialogContent>
                        <TextField
                            label="Event Name"
                            fullWidth
                            margin="dense"
                            value={eventNameUpdate}
                            onChange={(e) => setEventNameUpdate(e.target.value)}
                        />
                        <TextField
                            label="Event Date"
                            type="date"
                            fullWidth
                            margin="dense"
                            InputLabelProps={{ shrink: true }}
                            value={eventDateUpdate}
                            onChange={(e) => setEventDateUpdate(e.target.value)}
                        />
                        <TextField
                            label="Photographer Password"
                            fullWidth
                            margin="dense"
                            type={showPhotographerPassword ? 'text' : 'password'}
                            value={updatePhotographerPassword}
                            onChange={(e) => setupdatePhotographerPassword(e.target.value)}
                            required
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton onClick={() => setShowPhotographerPassword((prev) => !prev)} edge="end">
                                            {showPhotographerPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <TextField
                            label="Attendee Password"
                            fullWidth
                            margin="dense"
                            type={showAttendeePassword ? 'text' : 'password'}
                            value={updateAttendeePassword}
                            onChange={(e) => setupdateAttendeePassword(e.target.value)}
                            required
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton onClick={() => setShowAttendeePassword((prev) => !prev)} edge="end">
                                            {showAttendeePassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <Box display="flex" alignItems={{ xs: "flex-start", sm: "center" }} justifyContent="space-between" width="100%" flexDirection={{ xs: "column", sm: "row" }}>
                            <Box display="flex" alignItems="center" gap={1}>
                                <Typography variant="body2"><strong>Watermark Status</strong></Typography>
                                <Switch
                                    checked={enabled}
                                    onChange={(e) => setEnabled(e.target.checked)}
                                />
                            </Box>
                            <Box display="flex" alignItems="center" gap={1}>
                                <Typography variant="body2"><strong>Guest Privacy</strong></Typography>
                                <Switch
                                    checked={viewAllStatus}
                                    onChange={(e) => setViewAllStatus(e.target.checked)}
                                />
                            </Box>
                        </Box>
                    </DialogContent>
                    {errors && (
                        <p style={{ color: 'red', marginTop: 0, marginBottom: '10px', textAlign: 'center' }}>
                            {errors}
                        </p>
                    )}
                    <DialogActions>
                        <Button onClick={handleCancelEventModal} color="error" variant="outlined" >Cancel</Button>
                        <Button onClick={handleConfirmUpdate} sx={{ backgroundColor: "#0a475e" }} variant="contained">Modify</Button>
                    </DialogActions>
                </Dialog>

                <Dialog open={limitErrorModal} onClose={() => setlimitErrorModal(false)}>
                    {/* <DialogTitle>Limit</DialogTitle> */}
                    <DialogContent>
                        <Typography>{limitError ? limitError : null}</Typography>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setlimitErrorModal(false)} sx={{ backgroundColor: "#0a475e" }} variant="contained">ok</Button>
                    </DialogActions>
                </Dialog>

                {/* Confirmation of delete events */}
                <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
                    <DialogTitle>Confirm Delete</DialogTitle>
                    <DialogContent>
                        <Typography>Are you sure you want to delete this event?</Typography>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setOpenDialog(false)} color="error" variant="outlined" >
                            Cancel
                        </Button>
                        <Button onClick={handleConfirmDelete} sx={{ color: '#fff' }} color="error" variant="contained">
                            Delete
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Modal for Album Qr Code */}
                <Modal open={qrModalOpen} onClose={() => setQrModalOpen(false)}>
                    <Box
                        sx={{
                            position: "absolute",
                            top: "50%",
                            left: "50%",
                            transform: "translate(-50%, -50%)",
                            bgcolor: "white",
                            boxShadow: 24,
                            p: 4,
                            borderRadius: 2,
                            textAlign: "center"
                        }}
                    >
                        <IconButton
                            onClick={() => {
                                setQrModalOpen(false);
                                setName('');
                            }}
                            sx={{
                                position: "absolute",
                                top: 8,
                                right: 8,
                            }}
                        >
                            <CloseIcon />
                        </IconButton>
                        <h3>{qrCodeType === "attendees"
                            ? <>QR Code for Attendees<br />(Album - {name})</>
                            : <>QR Code for Photographer<br />(Album - {name})</>}
                        </h3>

                        {albumQrCodeUrl && (
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                <img
                                    src={albumQrCodeUrl}
                                    alt="QR Code"
                                    style={{ width: "200px", height: "200px", marginBottom: "16px" }}
                                />

                                {/* Button Group */}
                                <div style={{ display: "flex", gap: "10px" }}>
                                    {/* Download Button */}
                                    <button
                                        onClick={() => {
                                            const link = document.createElement("a");
                                            link.href = albumQrCodeUrl;
                                            link.download = "album_qrcode.png";
                                            document.body.appendChild(link);
                                            link.click();
                                            document.body.removeChild(link);
                                        }}
                                        style={{
                                            padding: "10px 20px",
                                            backgroundColor: "#1976d2",
                                            color: "white",
                                            border: "none",
                                            borderRadius: "5px",
                                            cursor: "pointer"
                                        }}
                                    >
                                        Download QR Code
                                    </button>

                                    {/* Copy URL Button */}
                                    <button
                                        onClick={() => {
                                            const copyUrl = `${URLS.albumQrCodeUrl}`.replace('#userType#', qrCodeType).replace('#albumId#', qrAlbumId);
                                            // const copyUrl = `${window.location.origin}/album/${qrCodeType}/${qrAlbumId}`;
                                            navigator.clipboard.writeText(copyUrl).then(() => {
                                                setSnackbarMessage("URL copied to clipboard!");
                                                setSnackbarOpen(true);
                                            }).catch(() => {
                                                setSnackbarMessage("Failed to copy URL.");
                                                setSnackbarOpen(true);
                                            });
                                        }}
                                        style={{
                                            padding: "10px 20px",
                                            backgroundColor: "#43a047", // Green
                                            color: "white",
                                            border: "none",
                                            borderRadius: "5px",
                                            cursor: "pointer"
                                        }}
                                    >
                                        Copy URL
                                    </button>
                                </div>
                            </div>
                        )}
                    </Box>
                </Modal>

                {/* Modal for showing QR Code */}
                <Modal open={openQr} onClose={() => setOpenQr(false)}>
                    <Box
                        sx={{
                            position: "absolute",
                            top: "50%",
                            left: "50%",
                            transform: "translate(-50%, -50%)",
                            bgcolor: "white",
                            boxShadow: 24,
                            p: 4,
                            borderRadius: 2,
                            textAlign: "center"
                        }}
                    >
                        <IconButton
                            onClick={() => { setOpenQr(false); setName(''); }}
                            sx={{
                                position: "absolute",
                                top: 8,
                                right: 8,
                            }}
                        >
                            <CloseIcon />
                        </IconButton>
                        <h3> QR Code for Attendees <br />(Event - {name} )</h3>

                        {qrcodeUrl && (
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                <img
                                    src={qrcodeUrl}
                                    alt="QR Code"
                                    style={{ width: "200px", height: "200px", marginBottom: "16px" }}
                                />

                                {/* Button Group */}
                                <div style={{ display: "flex", gap: "10px" }}>
                                    {/* Download Button */}
                                    <button
                                        onClick={() => {
                                            const link = document.createElement("a");
                                            link.href = qrcodeUrl;
                                            link.download = "event_qrcode.png";
                                            document.body.appendChild(link);
                                            link.click();
                                            document.body.removeChild(link);
                                        }}
                                        style={{
                                            padding: "10px 20px",
                                            backgroundColor: "#1976d2",
                                            color: "white",
                                            border: "none",
                                            borderRadius: "5px",
                                            cursor: "pointer"
                                        }}
                                    >
                                        Download QR Code
                                    </button>

                                    {/* Copy URL Button */}
                                    <button
                                        onClick={() => {
                                            const customUrl = `${URLS.attendeesUrl}`.replace('#eventId#', qrEventId);
                                            navigator.clipboard.writeText(customUrl).then(() => {
                                                setSnackbarMessage("URL copied to clipboard!");
                                                setSnackbarOpen(true);
                                            }).catch(() => {
                                                setSnackbarMessage("Failed to copy URL.");
                                                setSnackbarOpen(true);
                                            });
                                        }}
                                        style={{
                                            padding: "10px 20px",
                                            backgroundColor: "#43a047", // Green
                                            color: "white",
                                            border: "none",
                                            borderRadius: "5px",
                                            cursor: "pointer"
                                        }}
                                    >
                                        Copy URL
                                    </button>
                                </div>
                            </div>
                        )}
                    </Box>
                </Modal>

                {/* Modal for upload and showing QR Code */}
                <Modal open={openQrModal} onClose={() => setOpenQrModal(false)}>
                    <Box
                        sx={{
                            minWidth: 300,
                            position: "absolute",
                            top: "50%",
                            left: "50%",
                            transform: "translate(-50%, -50%)",
                            bgcolor: "white",
                            boxShadow: 24,
                            p: 4,
                            borderRadius: 2,
                            textAlign: "center",
                        }}
                    >
                        <IconButton
                            onClick={() => { setOpenQrModal(false); setName(''); }}
                            sx={{
                                position: "absolute",
                                top: 8,
                                right: 8,
                            }}
                        >
                            <CloseIcon />
                        </IconButton>
                        <h3> QR Code for Photographers <br />(Event - {name})</h3>
                        {qrCodeUpload && (
                            <>
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                    <img src={qrCodeUpload} alt="QR Code" style={{ width: "200px", height: "200px", marginBottom: "16px" }} />
                                    <div style={{ display: "flex", gap: "10px" }}>
                                        <button
                                            onClick={() => {
                                                const link = document.createElement("a");
                                                link.href = qrCodeUpload;
                                                link.download = "event_qrcode_Upload.png";
                                                document.body.appendChild(link);
                                                link.click();
                                                document.body.removeChild(link);
                                            }}
                                            style={{
                                                padding: "10px 20px",
                                                backgroundColor: "#1976d2",
                                                color: "white",
                                                border: "none",
                                                borderRadius: "5px",
                                                cursor: "pointer"
                                            }}
                                        >
                                            Download QR Code
                                        </button>
                                        <button
                                            onClick={() => {
                                                const uploadUrl = `${URLS.photographerUrl}`.replace('#eventId#', qrEventUpload);
                                                // const uploadUrl = `${window.location.origin}/events/Photographer/${qrEventUpload}`;
                                                navigator.clipboard.writeText(uploadUrl).then(() => {
                                                    setSnackbarMessage("URL copied to clipboard!");
                                                    setSnackbarOpen(true);
                                                })
                                                    .catch(() => {
                                                        setSnackbarMessage("Failed to copy URL.");
                                                        setSnackbarOpen(true);
                                                    });
                                            }}
                                            style={{
                                                padding: "10px 20px",
                                                backgroundColor: "#43a047", // Green
                                                color: "white",
                                                border: "none",
                                                borderRadius: "5px",
                                                cursor: "pointer"
                                            }}
                                        >
                                            Copy URL
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </Box>
                </Modal>

                {/* Modal for Adding Album */}
                <Dialog open={openAlbum} onClose={() => setOpenAlbum(false)}>
                    <DialogTitle style={{ textAlign: 'center' }}>Add Album</DialogTitle>
                    <DialogContent>
                        <TextField
                            label="Album Name"
                            fullWidth
                            margin="dense"
                            value={albumName}
                            onChange={(e) => setAlbumName(e.target.value)}
                            required
                        />
                        <TextField
                            label="Photographer Password"
                            fullWidth
                            margin="dense"
                            type={showPhotographerPassword ? 'text' : 'password'}
                            value={photographerPassword}
                            onChange={(e) => setPhotographerPassword(e.target.value)}
                            required
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton onClick={() => setShowPhotographerPassword((prev) => !prev)} edge="end">
                                            {showPhotographerPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <TextField
                            label="Attendee Password"
                            fullWidth
                            margin="dense"
                            type={showAttendeePassword ? 'text' : 'password'}
                            value={attendeePassword}
                            onChange={(e) => setAttendeePassword(e.target.value)}
                            required
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton onClick={() => setShowAttendeePassword((prev) => !prev)} edge="end">
                                            {showAttendeePassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />

                        <Box display="flex" alignItems={{ xs: "flex-start", sm: "center" }} justifyContent="space-between" width="100%" flexDirection={{ xs: "column", sm: "row" }} gap={2}>
                            {userCurrrentSubscription?.subscriptionDetails?.enable_photobooth_slots && (
                                <>
                                    <Box display="flex" alignItems="center" gap={1}>
                                        <Typography variant="body2"><strong>Enable Photobooth</strong></Typography>
                                        <Switch
                                            checked={enablePhotobooth}
                                            onChange={(e) => handlePhotoboothChange(e.target.checked)}
                                        />
                                    </Box>
                                    <Tooltip
                                        title={PRIVACY_MODE_TOOLTIP}
                                        open={showPrivacyModeTooltip}
                                        arrow
                                        placement="top"
                                        disableHoverListener
                                        disableFocusListener
                                        disableTouchListener
                                    >
                                        <Box display="flex" alignItems="center" gap={1}>
                                            <Typography variant="body2"><strong>Privacy Mode</strong></Typography>
                                            <Switch
                                                checked={privacyMode}
                                                onChange={(e) => setPrivacyMode(e.target.checked)}
                                            />
                                        </Box>
                                    </Tooltip>
                                </>
                            )}
                        </Box>
                </DialogContent>
                {errors && (
                    <p style={{ color: 'red', marginTop: 0, marginBottom: '10px', textAlign: 'center' }}>
                        {errors}
                    </p>
                )}
                <DialogActions>
                    <Button onClick={handleCancelCreateAlbumModal} color="error" variant="outlined">Cancel</Button>
                        <Button onClick={createAlbums} sx={{ backgroundColor: "#0a475e" }} variant="contained">Add</Button>
                    </DialogActions>
                </Dialog>

                {/* {Modal for Album Delete} */}
                <Dialog open={openModal} onClose={() => setOpenModal(false)}>
                    <DialogTitle sx={{ textAlign: 'center' }}> Confirm Delete</DialogTitle>
                    <DialogContent>
                        <DialogContentText>
                            <Typography>Are you sure you want to delete this album?</Typography>
                        </DialogContentText>
                        {deleteError && (
                            <Typography color="error" variant="body2">
                                {deleteError}
                            </Typography>
                        )}
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setOpenModal(false)} color="error" variant="outlined">
                            Cancel
                        </Button>
                        <Button onClick={handleAlbumDelete} sx={{ color: '#fff' }} color="error" variant="contained">
                            Delete
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Snackbar for show message*/}
                <Snackbar
                    open={snackbarOpen}
                    autoHideDuration={3000}
                    onClose={() => setSnackbarOpen(false)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                >
                    <Alert severity="success" onClose={() => setSnackbarOpen(false)} variant="filled" sx={{ width: '100%' }}>
                        {snackbarMessage}
                    </Alert>
                </Snackbar>


                {/* </div > */}
            </Box>
        </>
    );
};

export default Events;
