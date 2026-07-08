import React, { useState , useEffect,useContext} from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Slider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Grid,
  ToggleButton,
  ToggleButtonGroup,
  Switch,
} from "@mui/material";
import HttpRequests from "../../utils/HttpRequests";
import URLS from "../../utils/constant";
import Loader from "../../components/Loader/loader";
import { SnackbarContext } from "../../context/SnackbarProvider";
import watermarkImage from "../../assests/images/watermark.jpeg";

function WatermarkSettings() {
  const [type, setType] = useState("text");
  const [text, setText] = useState("[Business Name]");
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [opacity, setOpacity] = useState(100);
  const [size, setSize] = useState(100);
  const [position, setPosition] = useState("bottom-right");
  const [isloading, issetloading] = useState(false);
  const { showMessage } = useContext(SnackbarContext);
  const [enabled, setEnabled] = useState(false);
  const [subText, setSubText] = useState("");
  const [textWatermarkPreview, setTextWatermarkPreview] = useState(null);

  useEffect(() => {
    if (type === "text") {
      setLogoFile(null);
      setLogoPreview(null);
    }
  }, [type]);

  useEffect(() => {
    if (type === "text") {
      const base64 = generateTextWatermarkBase64({
        text,
        subText,
        opacity,
      });
      setTextWatermarkPreview(base64);
    }
  }, [text, subText, size, opacity, type]);

  useEffect(() => {
    showWatermarkPreview();
  },[]);

  /* ---------- Logo Upload ---------- */
  const handleLogoUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const ALLOWED_IMAGE_TYPES = [ "image/jpeg", "image/jpg", "image/png"];
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      showMessage("Only JPG and PNG image formats are allowed.", "error");
      e.target.value = ""; // reset input
      return;
    }
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  function generateTextWatermarkBase64({
    text,
    subText,
    opacity,
    fontFamily = "Arial",
  }) {
    const BASE_FONT_SIZE = 500;
    const padding = 5;
    const subFontSize = 400;
    const scale = window.devicePixelRatio || 1;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    ctx.font = `600 ${BASE_FONT_SIZE}px ${fontFamily}`;
    const mainWidth = ctx.measureText(text).width;

    let subWidth = 0;
    if (subText) {
      ctx.font = `${subFontSize}px ${fontFamily}`;
      subWidth = ctx.measureText(subText).width;
    }

    const width = Math.max(mainWidth, subWidth) + padding * 2;
    const height = BASE_FONT_SIZE + (subText ? subFontSize + 8 : 0) + padding * 2;

    canvas.width = width * scale;
    canvas.height = height * scale;

    ctx.scale(scale, scale);
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = `rgba(255,255,255,${opacity / 100})`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    // Main text
    ctx.font = `600 ${BASE_FONT_SIZE}px ${fontFamily}`;
    ctx.fillText(text, width / 2, padding);

    // Sub text
    if (subText) {
      ctx.font = `${subFontSize}px ${fontFamily}`;
      ctx.globalAlpha = 0.85;
      ctx.fillText(subText, width / 2, padding + BASE_FONT_SIZE + 6);
    }

    return canvas.toDataURL("image/png");
  }

  /* ---------- Save Settings ---------- */
  const handleSave = async () => {
    issetloading(true);
    try {
      if (type === "text") {
        if (!text || !text.trim()) {
          showMessage("Watermark text cannot be empty.", "error");
          return;
        }

        if (text.trim().length < 3) {
          showMessage("Watermark text must be at least 3 characters.", "error");
          return;
        }
      }

      if (type === "logo") {
        if (!logoFile && !logoPreview) {
          showMessage("Please upload a watermark image.", "error");
          return;
        }
      }

      const formData = new FormData();
      formData.append("type", type);
      formData.append("position", position);
      formData.append("opacity", opacity);
      formData.append("size", size);
      formData.append("globally_enabled_events", enabled ? "enable" : "not_enable");
      if (type === "text") {
        formData.append("text1", text);
        formData.append("text2", subText);
        formData.append("watermark_value", textWatermarkPreview);
      }

      if (type === "logo" && logoFile) {
        formData.append("logo", logoFile);
      }
      const request = new HttpRequests();
      const response = await request.post(URLS.watermarkSettings, formData, {
        "Content-Type": "multipart/form-data",
      }
      );

      if (response && response.status === 200) {
        showWatermarkPreview();
        showMessage("Watermark settings saved successfully!", "success");
      }
    } catch (error) {
      showMessage(` ${error.error || error.message || `Error saving watermark ${type}!`}`, "error");
    }finally {
      issetloading(false);
      setLogoFile(null);
      setLogoPreview(null);
      setText("[Business Name]");
    }
  };

  /* ---------- Preview Watermark Settings ------- */
  const showWatermarkPreview = async () => {
    issetloading(true);
    try{
      const request = new HttpRequests();
      const response = await request.get(URLS.watermarkPreview);
      if(response && response.status === 200){
        const previewData = response.data?.watermark;
        const watermarkType = previewData.watermark_type === "image" ? "logo" : previewData.watermark_type;
        
        setType(watermarkType);
        setPosition(previewData.position);
        setOpacity(previewData.opacity);
        setSize(previewData.size);
        setEnabled(previewData.globally_enabled_events === "enable");

        if(previewData.watermark_type === "text"){
          setText(previewData.watermark_meta?.text1 || "");
          setSubText(previewData.watermark_meta?.text2 || "");
        } else if (previewData.watermark_type === "image") {
          const fileExt = previewData.watermark_value?.split(".").pop() || "png";
          const base64Image = `data:image/${fileExt};base64,${previewData.logoBase64}`;
          setLogoPreview(base64Image);
        }
      }
    }catch(error){
      console.error("Error fetching watermark preview:", error);
    }finally{
      issetloading(false);
    }
  }

  /* ---------- Position Styles ---------- */
  const positionStyleMap = {
    center: { top: "50%", left: "50%", transform: "translate(-50%, -50%)" },
    "top-left": { top: 10, left: 10 },
    "top-right": { top: 10, right: 10 },
    "top-center": { top: 10, left: "50%", transform: "translateX(-50%)" },
    "bottom-left": { bottom: 10, left: 10 },
    "bottom-center": { bottom: 10, left: "50%", transform: "translateX(-50%)" },
    "bottom-right": { bottom: 10, right: 10 },
  };

  const positionStyle = positionStyleMap[position];

  return (
    <>
      {isloading && <Loader />}
      <Box
        sx={{
          px: { xs: 2, sm: 3, md: 4 },
          py: { xs: 2, sm: 3 },
          width: { xs: "100%", sm: "90%", md: "900px" },
          margin: "0 auto",
        }}
      >
        <Typography variant="h5" mb={3}>
          Watermarks
        </Typography>

        <Grid container spacing={3}>
          {/* SETTINGS */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" mb={2}>
                  <Typography variant="h6">
                    Enable Watermark For All Events
                  </Typography>
                  <Switch
                    checked={enabled}
                    onChange={(e) => setEnabled(e.target.checked)}
                  />
                </Box>
                <Typography variant="h6" mb={2}>
                  Watermark Type
                </Typography>

                <ToggleButtonGroup
                  fullWidth
                  exclusive
                  value={type}
                  onChange={function (_, v) {
                    if (v) setType(v);
                  }}
                  sx={{ mb: 2 }}
                >
                  <ToggleButton value="text">Text</ToggleButton>
                  <ToggleButton value="logo">Logo</ToggleButton>
                </ToggleButtonGroup>

                {type === "text" && (
                  <>
                    <TextField
                      fullWidth
                      label="Watermark Text"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      sx={{ mb: 2 }}
                    />

                    <TextField
                      fullWidth
                      label="Sub Text (optional)"
                      value={subText}
                      onChange={(e) => setSubText(e.target.value)}
                      placeholder="Smaller text below watermark"
                    />
                  </>
                )}

                {type === "logo" && (
                  <Button variant="outlined" component="label" fullWidth>
                    Upload Logo
                    <input
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={handleLogoUpload}
                    />
                  </Button>
                )}

                <FormControl fullWidth margin="normal">
                  <InputLabel>Position</InputLabel>
                  <Select
                    value={position}
                    label="Position"
                    onChange={(e) => setPosition(e.target.value)}
                  >
                    <MenuItem value="top-left">Top Left</MenuItem>
                    <MenuItem value="top-right">Top Right</MenuItem>
                    <MenuItem value="top-center">Top Center</MenuItem>
                    <MenuItem value="center">Center</MenuItem>
                    <MenuItem value="bottom-left">Bottom Left</MenuItem>
                    <MenuItem value="bottom-center">Bottom Center</MenuItem>
                    <MenuItem value="bottom-right">Bottom Right</MenuItem>
                  </Select>
                </FormControl>

                <Typography mt={2}>Opacity</Typography>
                <Slider
                  value={opacity}
                  min={10}
                  max={100}
                  onChange={(_, v) => setOpacity(v)}
                />

                <Typography mt={2}>
                  {type === "text" ? "Text Size" : "Logo Size"}
                </Typography>
                <Slider
                  value={size}
                  min={type === "text" ? 12 : 30}
                  max={type === "text" ? 150 : 150}
                  onChange={(_, v) => setSize(v)}
                />

                <Button
                  variant="contained"
                  fullWidth
                  sx={{ mt: 3 }}
                  onClick={handleSave}
                >
                  Save Settings
                </Button>
              </CardContent>
            </Card>
          </Grid>

          {/* PREVIEW */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" mb={2}>
                  Preview
                </Typography>

                <Box
                  sx={{
                    position: "relative",
                    height: 260,
                    borderRadius: 2,
                    backgroundImage: `url(${watermarkImage})`,
                    backgroundPosition: "center",
                    backgroundSize: "cover",
                  }}
                >
                  {type === "text" && textWatermarkPreview && (
                    <Box
                      component="img"
                      src={textWatermarkPreview}
                      sx={{
                        position: "absolute",
                        width: size , // adjust width scaling if needed
                        opacity: opacity / 100,
                        ...positionStyle,
                      }}
                    />
                  )}

                  {type === "logo" && logoPreview && (
                    <Box
                      component="img"
                      src={logoPreview}
                      sx={{
                        position: "absolute",
                        width: size,
                        opacity: opacity / 100,
                        ...positionStyle,
                      }}
                    />
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </>
  );
}

export default WatermarkSettings;
