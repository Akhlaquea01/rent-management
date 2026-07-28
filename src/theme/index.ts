import { createTheme } from "@mui/material/styles";

declare module "@mui/material/styles" {
  interface Palette {
    status: {
      paid: string;
      paidBg: string;
      due: string;
      dueBg: string;
      overdue: string;
      overdueBg: string;
      pending: string;
      pendingBg: string;
    };
  }
  interface PaletteOptions {
    status?: Palette["status"];
  }
}

const theme = createTheme({
  palette: {
    primary: {
      main: "#1976d2",
      light: "#42a5f5",
      dark: "#1565c0",
    },
    secondary: {
      main: "#dc004e",
      light: "#ff5983",
      dark: "#9a0036",
    },
    success: {
      main: "#2e7d32",
      light: "#4caf50",
      dark: "#1b5e20",
    },
    warning: {
      main: "#ed6c02",
      light: "#ff9800",
      dark: "#e65100",
    },
    error: {
      main: "#d32f2f",
      light: "#ef5350",
      dark: "#c62828",
    },
    background: {
      default: "#f5f5f5",
      paper: "#ffffff",
    },
    status: {
      paid: "#2e7d32",
      paidBg: "#e8f5e9",
      due: "#ed6c02",
      dueBg: "#fff3e0",
      overdue: "#d32f2f",
      overdueBg: "#fdecea",
      pending: "#0288d1",
      pendingBg: "#e1f5fe",
    },
  },
  typography: {
    fontFamily: '"Excalifont","Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
    },
    h5: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 8,
  },
  transitions: {
    duration: {
      shortest: 120,
      shorter: 150,
      short: 200,
      standard: 250,
      complex: 350,
    },
    easing: {
      easeInOut: "cubic-bezier(.3,.8,.4,1)",
    },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          borderRadius: 8,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          borderRadius: 6,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
        },
      },
    },
  },
});

export default theme;
