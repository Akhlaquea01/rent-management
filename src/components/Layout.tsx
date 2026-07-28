import React, { useState } from 'react';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  useTheme,
  useMediaQuery,
  Button,
  Avatar,
  alpha,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  AccountBalance as AccountBalanceIcon,
  History as HistoryIcon,
  Assessment as AssessmentIcon,
  Logout as LogoutIcon,
  TrendingUp as TrendingUpIcon,
  Apartment as ApartmentIcon,
} from "@mui/icons-material";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const drawerWidth = 240;

interface LayoutProps {
  children: React.ReactNode;
}

const menuItems = [
  { text: "Dashboard", icon: <DashboardIcon />, path: "/" },
  { text: "Tenant Management", icon: <PeopleIcon />, path: "/tenants" },
  {
    text: "Advance Tracker",
    icon: <AccountBalanceIcon />,
    path: "/advance-tracker",
  },
  { text: "Tenant History", icon: <HistoryIcon />, path: "/tenant-history" },
  { text: "Reports", icon: <AssessmentIcon />, path: "/reports" },
  { text: "Expenditure Dashboard", icon: <TrendingUpIcon />, path: "/expenditure" },
];

const navItemHeight = 44;

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const activeIndex = menuItems.findIndex((item) => item.path === location.pathname);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const drawer = (
    <div>
      <Toolbar sx={{ gap: 1.5 }}>
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: 2,
            bgcolor: "primary.main",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <ApartmentIcon sx={{ color: "primary.contrastText", fontSize: 18 }} />
        </Box>
        <Typography
          variant="h6"
          noWrap
          component="div"
          sx={{ fontWeight: 700 }}
        >
          Rent Manager
        </Typography>
      </Toolbar>
      <Divider />
      <Box sx={{ position: "relative", py: 1.5 }}>
        <Box
          sx={{
            position: "absolute",
            left: 0,
            top: 12,
            width: 3,
            height: navItemHeight,
            borderRadius: "0 4px 4px 0",
            bgcolor: "primary.main",
            opacity: activeIndex >= 0 ? 1 : 0,
            transform: `translateY(${activeIndex >= 0 ? activeIndex * navItemHeight : 0}px)`,
            transition: (t) =>
              t.transitions.create(["transform", "opacity"], {
                duration: t.transitions.duration.standard,
                easing: t.transitions.easing.easeInOut,
              }),
          }}
        />
        <List sx={{ py: 0 }}>
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <ListItem key={item.text} disablePadding>
                <ListItemButton
                  selected={isActive}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => handleNavigation(item.path)}
                  sx={{
                    height: navItemHeight,
                    transition: (t) =>
                      t.transitions.create(["background-color", "color"], {
                        duration: t.transitions.duration.shorter,
                      }),
                    "&:hover": {
                      backgroundColor: (t) => alpha(t.palette.primary.main, 0.06),
                    },
                    "&.Mui-selected": {
                      backgroundColor: (t) => alpha(t.palette.primary.main, 0.12),
                      color: "primary.main",
                      fontWeight: 600,
                      "&:hover": {
                        backgroundColor: (t) => alpha(t.palette.primary.main, 0.16),
                      },
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      color: isActive ? "primary.main" : "text.secondary",
                      minWidth: 40,
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{ fontWeight: isActive ? 600 : 500, fontSize: "0.9rem" }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>
    </div>
  );

  return (
    <Box
      sx={{
        display: "flex",
        maxWidth: "100vw",
        overflowX: "hidden",
        width: "100%",
      }}
    >
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          bgcolor: "background.paper",
          color: "text.primary",
          borderBottom: "1px solid",
          borderColor: "divider",
          boxShadow: "none",
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: "none" } }}
          >
            <MenuIcon />
          </IconButton>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
              width: "100%",
            }}
          >
            <Typography
              variant="h6"
              noWrap
              component="div"
              sx={{
                fontWeight: 700,
                fontSize: { xs: "0.9rem", sm: "1.25rem" },
                maxWidth: { xs: "120px", sm: "200px", md: "none" },
                overflow: "hidden",
                textOverflow: "ellipsis",
                flex: 1,
              }}
            >
              {menuItems.find((item) => item.path === location.pathname)
                ?.text || "Rent Management System"}
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexShrink: 0 }}>
              <Button
                variant="text"
                color="inherit"
                onClick={handleLogout}
                sx={{
                  color: "text.secondary",
                  minWidth: { xs: "auto", sm: "auto" },
                  px: { xs: 1, sm: 2 },
                  "&:hover": { color: "error.main", backgroundColor: (t) => alpha(t.palette.error.main, 0.06) },
                }}
              >
                <Box sx={{ display: { xs: "none", sm: "flex" }, alignItems: "center", gap: 0.5 }}>
                  <LogoutIcon fontSize="small" />
                  Logout
                </Box>
                <Box sx={{ display: { xs: "flex", sm: "none" }, alignItems: "center" }}>
                  <LogoutIcon fontSize="small" />
                </Box>
              </Button>
              <Avatar sx={{ width: 32, height: 32, bgcolor: "primary.main", fontSize: "0.8rem", fontWeight: 700 }}>
                RM
              </Avatar>
            </Box>
          </Box>
        </Toolbar>
      </AppBar>
      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
        aria-label="Main navigation"
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          mt: "64px",
          minWidth: 0,
        }}
      >
        <Box key={location.pathname} className="page-enter">
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default Layout;