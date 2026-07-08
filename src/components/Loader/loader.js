import React from "react";
import CircularProgress from "@mui/material/CircularProgress";
import Box from "@mui/material/Box";
import "./Loader.css";

const Loader = () => {
  return (
    <Box className="loader-container">
      <CircularProgress className="custom-loader" size={60} thickness={4} />
    </Box>
  );
};

export default Loader;
