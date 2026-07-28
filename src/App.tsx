import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@mui/material/styles";
import { CssBaseline, Box, CircularProgress, Alert, Button, Typography } from "@mui/material";
import { Toaster } from "react-hot-toast";
import './styles/global.css';
import theme from "./theme";

// Components
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import TenantManagement from "./pages/TenantManagement";
import AdvanceTracker from "./pages/AdvanceTracker";
import TenantHistory from "./pages/TenantHistory";
import Reports from "./pages/Reports";
import ExpenditureDashboard from "./pages/ExpenditureDashboard";
import Login from "./pages/Login";

// Contexts
import { RentProvider, useRentContext } from "./context/RentContext";
import { AuthProvider, useAuth } from "./context/AuthContext";

function AppContent() {
  const { state, forceRefresh } = useRentContext();
  const { isAuthenticated, login } = useAuth();
  const { loading, error } = state;

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return <Login onLogin={login} />;
  }

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          gap: 2,
        }}
      >
        <CircularProgress />
        <Typography color="text.secondary">Loading data…</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          p: 3,
        }}
      >
        <Alert
          severity="error"
          sx={{ maxWidth: 480 }}
          action={
            <Button color="inherit" size="small" onClick={forceRefresh}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      </Box>
    );
  }

  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Box sx={{ display: "flex", minHeight: "100vh" }}>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tenants" element={<TenantManagement />} />
            <Route path="/advance-tracker" element={<AdvanceTracker />} />
            <Route path="/tenant-history" element={<TenantHistory />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/expenditure" element={<ExpenditureDashboard />} />
          </Routes>
        </Layout>
      </Box>
    </Router>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <RentProvider>
          <AppContent />
        </RentProvider>
      </AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#363636",
            color: "#fff",
          },
        }}
      />
    </ThemeProvider>
  );
}

export default App;
