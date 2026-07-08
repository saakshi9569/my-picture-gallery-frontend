import React, { useEffect, useState ,useContext} from "react";
import {
  Card, Grid, Typography, Box, Button, TextField,
} from "@mui/material";
import { PieChart, Pie, Cell, Tooltip } from 'recharts';
import HttpRequests from "../../utils/HttpRequests";
import URLS from "../../utils/constant";
import Loader from "../../components/Loader/loader";
import { SnackbarContext } from '../../context/SnackbarProvider';
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const navigate = useNavigate();
  const [subscriptionDetails, setSubscriptionDetails] = useState(null);
  const [fromMonth, setFromMonth] = useState("");
  const [toMonth, setToMonth] = useState("");
  const [minMonth, setMinMonth] = useState(null);
  const [maxMonth, setMaxMonth] = useState(null);
  const [loading, setLoading] = useState(false);
  const { showMessage } = useContext(SnackbarContext);
  const [hasActiveSubscription, setHasActiveSubscription] = useState(true);
  const [subscriptionUsage, setSubscriptionUsage] = useState({
    usedEvents: 0,
    maxEvents: 0,
    usedAlbums: 0,
    maxAlbums: 0,
    usedUploads: 0,
    maxUploads: 0,
    usedMemory: 0,
    maxMemory: 0,
  });
  const primaryColor = '#0a475e';
  const cardStyle = {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    p: 2,
    borderLeft: '5px solid',
    borderColor: primaryColor,
    height: '100%',
    flexWrap: 'wrap',
  };

  const contentBoxStyle = {
    flex: 1,
    minWidth: 0,
    pr: 2,
  };

  const chartBoxStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 80,
    mt: { xs: 2, md: 0 },
  };

  useEffect(() => {
    const fetchsubscriptionDetails = async () => {
      try {
        const request = new HttpRequests();
        const response = await request.get(URLS.setDateUrl);
        if (
          response?.message === "No active subscription found for this user." ||
          !response?.data
        ) {
          setSubscriptionDetails(null);
          setHasActiveSubscription(false);
          showMessage("No active subscription found. Please subscribe.", "warning");
          return;
        } else if (response?.data) {
          setSubscriptionDetails(response.data);
        }
      } catch (error) {
        showMessage(error.error || "Error fetching subscription details.", 'error');
      }
    };
    fetchsubscriptionDetails();
  }, []);

  useEffect(() => {
    if (subscriptionDetails?.startDate && subscriptionDetails?.endDate) {
      const formatDate = (date) => {
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
      };

      const startDate = new Date(subscriptionDetails.startDate);
      const endDate = new Date(subscriptionDetails.endDate);
      const formattedFrom = formatDate(startDate);
      const formattedTo = formatDate(endDate);

      setFromMonth(formattedFrom);
      setToMonth(formattedTo);
      setMinMonth(formattedFrom);
      setMaxMonth(formattedTo); 

      handleAlbumUsage(formattedFrom, formattedTo);
    }
  }, [subscriptionDetails]);

  const handleAlbumUsage = async (from,to) => { 
    setLoading(true);

    try {
      const payload = {
        fromMonth:from,
        toMonth:to,
      };
      const request = new HttpRequests();
      const response = await request.post(URLS.albumMemoryUsage, payload);

      if (response.status === 200) {
        const {  usageStats, deletedStats, subscriptionLimits, minMonth } = response.data;
        setMinMonth(minMonth);
        const maxMemory = subscriptionLimits.maximumStorageGB;

        const deletedStorageGB = parseFloat(deletedStats.deletedAlbumMemoryUsageMB) / 1024;
        const usedMemoryGB = parseFloat(usageStats.totalAlbumMemoryUsageMB) / 1024;
        const availableMemory = Math.floor(Math.max(maxMemory - usedMemoryGB, 0));
        let usedEvents = usageStats.totalEvents - deletedStats.deletedEventsCount;

        setSubscriptionUsage({
          deletedEventsCount: deletedStats.deletedEventsCount,
          deletedAlbumsCount: deletedStats.deletedAlbumsCount,
          deletedStorage: deletedStorageGB,
          maxEvents: subscriptionLimits.maximumEvents,
          maxAlbums: subscriptionLimits.maximumAlbums,
          maxUploads: subscriptionLimits.maximumUploads,
          maxMemory: parseFloat(subscriptionLimits.maximumStorageGB),
          usedEvents: usedEvents,
          usedAlbums: usageStats.totalAlbums,
          usedUploads: usageStats.totalImages,
          usedMemoryGB,
          availableMemory,
        });
      }
    } catch (error) {
      console.log("Error fetching usage data:", error);
      showMessage(error.error || "Error fetching usage data.",'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 2, sm: 3 },
        maxWidth: "100%",
        width: { xs: "100%", sm: "90%", md: "900px" },
        margin: "0 auto",
      }}
    >
      {loading && <Loader />}
      <Grid
        container
        spacing={0}
        justifyContent="flex-end"
        alignItems="center"
        sx={{ mb: 4 }}
      >
        <Grid item sx={{ maxWidth: 140, mr: "10px" }}>
          <TextField
            label="From Month"
            type="date"
            value={fromMonth}
            onChange={(e) => setFromMonth(e.target.value)}
            InputLabelProps={{ shrink: true }}
            inputProps={{
              max: toMonth,
              min: minMonth,
              style: { textAlign: "right" },
            }}
            InputProps={{
              style: { height: 36, fontSize: 14, paddingRight: 2 },
            }}
            size="small"
            fullWidth
          />
        </Grid>

        <Grid item sx={{ maxWidth: 140, mr: "10px" }}>
          <TextField
            label="To Month"
            type="date"
            value={toMonth}
            onChange={(e) => setToMonth(e.target.value)}
            InputLabelProps={{ shrink: true }}
            inputProps={{
              min: fromMonth,
              max: maxMonth,
              style: { textAlign: "right" },
            }}
            InputProps={{
              style: { height: 36, fontSize: 14, paddingRight: 2 },
            }}
            size="small"
            fullWidth
          />
        </Grid>
        <Grid item>
          <Button
            variant="contained"
            // color="#0a475e"
            onClick={() => handleAlbumUsage(fromMonth, toMonth)}
            sx={{ height: 36, minWidth: 120, backgroundColor: primaryColor }}
          >
            Search
          </Button>
        </Grid>
      </Grid>

      {/* cards to show storage */}
      <Grid container spacing={2}>
        {/* EVENTS */}
        <Grid item xs={12} sm={6} md={6}>
          <Card sx={cardStyle}>
            <Box sx={contentBoxStyle}>
              <Typography variant="h6" gutterBottom>
                Events
              </Typography>
              <Typography variant="body2">
                <strong>Total Events:</strong>{" "}
                {hasActiveSubscription
                  ? subscriptionUsage.maxEvents === 0
                    ? "Unlimited"
                    : subscriptionUsage.maxEvents
                  : "0"}
              </Typography>
              <Typography variant="body2">
                <strong>Events Used:</strong> {subscriptionUsage.usedEvents}
              </Typography>
              <Typography variant="body2">
                <strong>Remaining Events:</strong>{" "}
                {hasActiveSubscription
                  ? subscriptionUsage.maxEvents === 0
                    ? "Unlimited"
                    : Math.max(
                        subscriptionUsage.maxEvents -
                          subscriptionUsage.usedEvents,
                        0,
                      )
                  : "0"}
              </Typography>
              <Typography variant="body2">
                <strong>Events Deleted:</strong>{" "}
                {subscriptionUsage.deletedEventsCount || 0}
              </Typography>
            </Box>
            <Box sx={chartBoxStyle}>
              <PieChart width={80} height={80}>
                <Pie
                  data={[
                    { value: subscriptionUsage.usedEvents },
                    {
                      value: Math.max(
                        subscriptionUsage.maxEvents -
                          subscriptionUsage.usedEvents,
                        0,
                      ),
                    },
                  ]}
                  dataKey="value"
                  outerRadius={40}
                  label={false}
                >
                  <Cell fill="#1976d2" />
                  <Cell fill="#e0e0e0" />
                </Pie>
              </PieChart>
              <Tooltip formatter={(value) => `${value}`} />
            </Box>
          </Card>
        </Grid>

        {/* ALBUMS */}
        <Grid item xs={12} sm={6} md={6}>
          <Card sx={cardStyle}>
            <Box sx={contentBoxStyle}>
              <Typography variant="h6" gutterBottom>
                Albums
              </Typography>
              <Typography variant="body2">
                <strong>Total Albums:</strong>{" "}
                {hasActiveSubscription
                  ? subscriptionUsage.maxAlbums === 0
                    ? "Unlimited"
                    : subscriptionUsage.maxAlbums
                  : "0"}
              </Typography>
              <Typography variant="body2">
                <strong>Album Used:</strong> {subscriptionUsage.usedAlbums}
              </Typography>
              <Typography variant="body2">
                <strong>Remaining Albums:</strong>{" "}
                {hasActiveSubscription
                  ? subscriptionUsage.maxAlbums === 0
                    ? "Unlimited"
                    : Math.max(
                        subscriptionUsage.maxAlbums -
                          subscriptionUsage.usedAlbums,
                        0,
                      )
                  : "0"}
              </Typography>
              <Typography variant="body2">
                <strong>Album Deleted:</strong>{" "}
                {subscriptionUsage.deletedAlbumsCount || 0}
              </Typography>
            </Box>
            <Box sx={chartBoxStyle}>
              <PieChart width={80} height={80}>
                <Pie
                  data={[
                    { value: subscriptionUsage.usedAlbums },
                    {
                      value: Math.max(
                        subscriptionUsage.maxAlbums -
                          subscriptionUsage.usedAlbums,
                        0,
                      ),
                    },
                  ]}
                  dataKey="value"
                  outerRadius={40}
                  label={false}
                >
                  <Cell fill="#9c27b0" />
                  <Cell fill="#f3e5f5" />
                </Pie>
              </PieChart>
            </Box>
          </Card>
        </Grid>

        {/* MEMORY */}
        <Grid item xs={12} sm={6} md={6}>
          <Card sx={cardStyle}>
            <Box sx={contentBoxStyle}>
              {/* <Typography variant="h6" gutterBottom sx={{ color: '#6e6e6e' }}>Memory</Typography> */}
              <Typography variant="h6" gutterBottom>
                Storage
              </Typography>
              <Typography variant="body2">
                <strong>Total Storage:</strong>{" "}
                {hasActiveSubscription
                  ? subscriptionUsage.maxMemory === 0
                    ? "Unlimited"
                    : `${subscriptionUsage.maxMemory} GB`
                  : "0"}
              </Typography>
              <Typography variant="body2">
                <strong>Used Storage:</strong>{" "}
                {(subscriptionUsage.usedMemoryGB || 0).toFixed(4)} GB
              </Typography>
              <Typography variant="body2">
                <strong>Available Storage:</strong>{" "}
                {hasActiveSubscription
                  ? subscriptionUsage.maxMemory === 0
                    ? "Unlimited"
                    : Math.floor(
                        Math.max(
                          subscriptionUsage.maxMemory -
                            subscriptionUsage.usedMemoryGB || 0,
                        ),
                      )
                  : "0"}{" "}
                GB
              </Typography>
            </Box>
            {subscriptionUsage.maxMemory !== 0 && (
              <Box sx={chartBoxStyle}>
                <PieChart width={80} height={80}>
                  <Pie
                    data={[
                      { value: subscriptionUsage.usedMemoryGB },
                      {
                        value: Math.max(
                          subscriptionUsage.maxMemory -
                            subscriptionUsage.usedMemoryGB,
                          0,
                        ),
                      },
                    ]}
                    dataKey="value"
                    outerRadius={40}
                    label={false}
                  >
                    <Cell fill="#607d8b" />
                    <Cell fill="#cfd8dc" />
                  </Pie>
                </PieChart>
              </Box>
            )}
          </Card>
        </Grid>

        {/* IMAGES */}
        <Grid item xs={12} sm={6} md={6}>
          <Card sx={cardStyle}>
            <Box sx={contentBoxStyle}>
              <Typography variant="h6" gutterBottom>
                Images
              </Typography>
              <Typography variant="body2">
                <strong>Total Images:</strong>{" "}
                {hasActiveSubscription
                  ? subscriptionUsage.maxUploads === 0
                    ? "Unlimited"
                    : subscriptionUsage.maxUploads
                  : "0"}
              </Typography>
              <Typography variant="body2">
                <strong>Images Used:</strong> {subscriptionUsage.usedUploads}
              </Typography>
              <Typography variant="body2">
                <strong>Remaining Images:</strong>{" "}
                {hasActiveSubscription
                  ? subscriptionUsage.maxUploads === 0
                    ? "Unlimited"
                    : Math.max(
                        subscriptionUsage.maxUploads -
                          subscriptionUsage.usedUploads,
                        0,
                      )
                  : "0"}
              </Typography>
            </Box>
            <Box sx={chartBoxStyle}>
              <PieChart width={80} height={80}>
                <Pie
                  data={[
                    { value: subscriptionUsage.usedUploads },
                    {
                      value: Math.max(
                        subscriptionUsage.maxUploads -
                          subscriptionUsage.usedUploads,
                        0,
                      ),
                    },
                  ]}
                  dataKey="value"
                  outerRadius={40}
                  label={false}
                >
                  <Cell fill="#9c27b0" />
                  <Cell fill="#f3e5f5" />
                </Pie>
              </PieChart>
            </Box>
          </Card>
        </Grid>
      </Grid>

      {!hasActiveSubscription && (
        <Box
          sx={{
            mt: 4,
            textAlign: "center",
            p: 2,
            backgroundColor: "#fff3cd",
            border: "1px solid #ffeeba",
            borderRadius: 2,
          }}
        >
          <Typography variant="body1" sx={{ color: "#856404" }}>
            You don’t have any active subscription.&nbsp;
            <Typography
              component="span"
              sx={{
                color: primaryColor,
                fontWeight: 600,
                cursor: "pointer",
                textDecoration: "underline",
              }}
              onClick={() => navigate("/usersubscription")}
            >
              Click here
            </Typography>
            &nbsp;to subscribe.
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default Dashboard;



