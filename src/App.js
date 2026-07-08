import React from "react";
import {BrowserRouter as Router, Routes, Route } from  "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/dashboard/Dashboard";
import Setting  from "./pages/settings/setting";
import Layout from "./layout/Layout";
import Events from "./pages/events/Events"
import FAQ from "./pages/faq/FAQ";
import CommonPage from "./pages/common/commonPage"
import UserSubscription from "./pages/userSubscription/userSubscription";
import CardsPage from "./pages/cards/CardsPage";
import CommonSnackbar from "./components/Snackbar/commonsnackbar";
import { SnackbarProvider } from "./context/SnackbarProvider"
import AuthLayout from "./pages/Auth/AuthLayout";
import ForgotPassword from "./pages/Auth/ForgotPassword";
import AdminToUserLogin from "./pages/AdminLogin/AdminToUserLogin";
import WatermarkSettings from "./pages/watermark/watermarkSettings";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "/";
    return null;
  }

  return children;
}

const ProtectedEventRoute = ({ children }) => {
  const token = localStorage.getItem("token") || localStorage.getItem("admin_token");
  if (!token) {
    window.location.href = "/";
    return null;
  }

  return children;
}

const IsLoggedIn = ({ children }) => {
  const token = localStorage.getItem("token");
  if (token) {
    window.location.href = "/dashboard";
    return null;
  }
  return children;
};


function App() {
  return (
    <SnackbarProvider>
      <Router>
        <Routes>
          <Route element={<AuthLayout />}>
            <Route path="/forgot-password" element={< ForgotPassword />} />
            <Route path="/" element={<IsLoggedIn><Login /></IsLoggedIn>} />
          </Route>
          <Route path="/album/attendees/:albumId" element={<CommonPage  isAlbum={true}/> }/>
          <Route path="/album/photographer/:albumId" element={<CommonPage  isAlbum={true}/>}/>
          <Route path="/events/photographer/:eventId" element={<CommonPage />} />
          <Route path="/events/attendees/:eventId" element={<CommonPage />} />
          <Route element={<Layout />}>
            <Route path="/usersubscription" element={<ProtectedRoute><UserSubscription /></ProtectedRoute>} />
            <Route path="/cards" element={<ProtectedRoute><CardsPage /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/setting" element={<ProtectedRoute><Setting /></ProtectedRoute>} />
            <Route path="/events" element={<ProtectedEventRoute><Events /></ProtectedEventRoute>} />
            <Route path="/faq" element={<ProtectedRoute><FAQ /></ProtectedRoute>} />
            <Route path="/watermarksettings" element={<ProtectedRoute><WatermarkSettings /></ProtectedRoute>} />
            <Route path="admin-to-user" element={<AdminToUserLogin />} />
          </Route>
        </Routes>
        <CommonSnackbar/>
      </Router>
    </SnackbarProvider>
  );
}

export default App;
