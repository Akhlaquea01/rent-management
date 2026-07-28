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
      fontWeight: 700,
      letterSpacing: "-0.01em",
    },
    h5: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 600,
    },
    subtitle2: {
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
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
          boxShadow: "0 1px 3px rgba(15,23,42,0.06), 0 1px 2px rgba(15,23,42,0.04)",
          borderRadius: 12,
          border: "1px solid rgba(15,23,42,0.06)",
          transition: "box-shadow 200ms cubic-bezier(.3,.8,.4,1), transform 200ms cubic-bezier(.3,.8,.4,1), border-color 200ms",
          "&:hover": {
            boxShadow: "0 8px 24px rgba(15,23,42,0.10), 0 2px 6px rgba(15,23,42,0.06)",
            borderColor: "rgba(15,23,42,0.10)",
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: {
          borderRadius: 12,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          borderRadius: 8,
          fontWeight: 600,
        },
        contained: {
          boxShadow: "0 1px 2px rgba(15,23,42,0.08)",
          "&:hover": {
            boxShadow: "0 4px 12px rgba(15,23,42,0.14)",
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 8,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: "0 1px 3px rgba(15,23,42,0.12)",
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          marginLeft: 8,
          marginRight: 8,
          width: "auto",
        },
      },
    },
  },
});

export default theme;
