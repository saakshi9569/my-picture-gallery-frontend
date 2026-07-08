import React, { useState, useRef } from "react";
import {
  Box,
  Button,
  CssBaseline,
  CircularProgress,
} from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import URLS from "../../utils/constant";

const primaryColor = "#4e97b1f5";

const FilterImage = () => {
  const fileInputRef = useRef(null);
  const [isloading, setIsloading] = useState(false);
  const [matchedImages, setMatchedImages] = useState([]);

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("image", file);
    setIsloading(true);
    setMatchedImages([]);
    try {
      const response = await fetch(URLS.imageFilter, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      console.log("Server Response:", data);

      if (data.status === "success") {
        setMatchedImages(data.matchedImages);
        // alert("Match found: " + data.matchedImages.join(", "));
      } else {
        setMatchedImages([]);
        // alert("No match found.");
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      // alert("Error processing image.");
    } finally {
      setIsloading(false);
    }
  };

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        {/* File Upload Section in Main Content */}
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mt: 3 }}>
          <Button
            variant="contained"
            component="label"
            startIcon={<UploadFileIcon />}
            sx={{ backgroundColor: primaryColor, color: "white" }}
          // onClick={handleFileUploadClick}
          >
            Upload Image
            <input type="file" ref={fileInputRef} hidden onChange={handleFileChange} />
          </Button>
        </Box>

        {/* Loader */}
        {isloading && (
          <Box sx={{ display: "flex", justifyContent: "center", mt: 20 }}>
            <CircularProgress />
          </Box>
        )}

        {/* Display Matched Images */}
        {!isloading && matchedImages.length > 0 && (
          <Box sx={{ mt: 4 }}>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
              {matchedImages.map((img, index) => (
                <Box key={index} sx={{ width: 250, height: 250, borderRadius: 2, overflow: "hidden" }}>
                  <img src={img.url} alt={img.filename} width="100%" height="100%" style={{ objectFit: "cover" }} />
                </Box>
              ))}
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default FilterImage;
