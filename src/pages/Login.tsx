import React, { useState } from "react";
import {
  Box,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  Paper,
} from "@mui/material";
import { LockOutlined, Apartment as ApartmentIcon } from "@mui/icons-material";
import { keyframes } from "@emotion/react";

const panelIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const currentYear = new Date().getFullYear().toString();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (password === currentYear) {
      // Store authentication in localStorage
      localStorage.setItem("rentManagementAuth", "true");
      localStorage.setItem("rentManagementAuthTime", Date.now().toString());
      onLogin();
    } else {
      setError("Incorrect password. Please try again.");
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "background.default",
        p: 2,
      }}
    >
      <Paper
        elevation={2}
        sx={{
          maxWidth: 640,
          width: "100%",
          borderRadius: 3,
          overflow: "hidden",
          display: "flex",
          animation: `${panelIn} 350ms cubic-bezier(.3,.8,.4,1) both`,
        }}
      >
        <Box
          sx={{
            display: { xs: "none", sm: "flex" },
            flexDirection: "column",
            justifyContent: "space-between",
            width: "44%",
            bgcolor: "primary.dark",
            color: "primary.contrastText",
            p: 4,
          }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              bgcolor: "rgba(255,255,255,0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ApartmentIcon />
          </Box>
          <Box>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Rent Management
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.85 }}>
              Tenants, dues, advances and expenses in one place.
            </Typography>
          </Box>
        </Box>

        <CardContent sx={{ p: 4, flex: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
            <LockOutlined color="primary" />
            <Typography variant="h6" fontWeight={600}>
              Welcome back
            </Typography>
          </Box>

          <form onSubmit={handleSubmit}>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <TextField
              fullWidth
              type="password"
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              variant="outlined"
              sx={{ mb: 3 }}
              autoFocus
            />

            <Button type="submit" fullWidth variant="contained" size="large">
              Log in
            </Button>
          </form>
        </CardContent>
      </Paper>
    </Box>
  );
};

export default Login; 