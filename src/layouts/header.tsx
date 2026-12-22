import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  Divider,
} from "@mui/material";
import { Link as RouterLink, NavLink, useNavigate } from "react-router";
import Tooltip from "@mui/material/Tooltip";
import { useState } from "react";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import { useAppDispatch, useAppSelector } from "../store/hook";
import { selectStatus, selectUser } from "../store/auth/authSelectors";
import { logoutThunk } from "../store/auth/authThunks";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import { useSnackbar } from "../contexts/SnackbarContext";

const navigationItems = [
  { label: "Home", to: "/", end: true },
  { label: "Popular", to: "/popular" },
  { label: "Information", to: "/information" },
];

// Style for account menu items: rounded, inset hover, smooth transition
const menuItemSx = {
  borderRadius: 1.5,
  fontSize: 14,
  py: 0.75,
  px: 1.25,
  transition: "background-color 120ms ease",
  "&:hover": { bgcolor: "action.hover" },
  "&.Mui-focusVisible": { bgcolor: "action.hover" },
};

export default function Header() {
  const navigate = useNavigate();

  // State
  const [search, setSearch] = useState("");
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const openMenu = Boolean(anchorEl);

  // Redux state
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectStatus);
  const user = useAppSelector(selectUser);
  const isAdmin = user?.role?.toLowerCase() === "admin";

  // Context
  const { showSnackbar } = useSnackbar();

  // Open menu
  const handleOpenMenu = (e: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(e.currentTarget);
  };

  // Close menu
  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  // Logout
  const handleLogout = async () => {
    handleCloseMenu();

    // Dispatch logoutThunk and change user state
    await dispatch(logoutThunk());

    showSnackbar("Logout success", "info");

    navigate("/login");
  };

  return (
    // AppBar: Header
    <AppBar
      position="sticky"
      color="inherit"
      elevation={0} //Turn off shadow
      sx={{ borderBottom: 1, borderColor: "divider" }}
    >
      {/* Toolbar: content */}
      <Toolbar
        component="nav" //Render toolbar -> nav
        aria-label="Main navigation"
        sx={{
          width: "100%",
          maxWidth: 1200,
          mx: "auto",
          gap: 2,
          minHeight: "56px !important",
          px: { xs: 2, sm: 3 }, //Padding
        }}
      >
        {/* Left: Title, Icon */}
        <Box
          component={RouterLink}
          to="/"
          aria-label="Book Store - Home"
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            color: "text.primary",
            textDecoration: "none",
            flexShrink: 0,
          }}
        >
          <MenuBookOutlinedIcon />
          <Typography
            sx={{
              fontSize: 16,
              fontWeight: 500,
              transform: "translateY(1px)",
            }}
          >
            Book Store
          </Typography>
        </Box>

        {/* Middler: Navigation Bar */}
        <Box sx={{ display: { xs: "none", lg: "flex" }, gap: 0.5, mx: "auto" }}>
          {navigationItems.map((item) => (
            <Button
              key={item.to}
              component={NavLink}
              to={item.to}
              end={item.end}
              className="nav-link"
              sx={{
                color: "text.secondary",
                textTransform: "none",
                "&.active": {
                  bgcolor: "action.selected",
                  color: "text.primary",
                },
              }}
            >
              {item.label}
            </Button>
          ))}
        </Box>

        {/* Right: Search, Cart, User */}

        {/* Search */}
        <TextField
          size="small"
          placeholder="Search books..."
          aria-label="Search books"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{
            ml: "auto",
            width: { xs: "min(42vw, 220px)", sm: 220 },
            "& .MuiOutlinedInput-root": {
              bgcolor: "grey.100",
              "& fieldset": { border: 0 },
            },
          }}
          // Pass prop into MUI Component
          slotProps={{
            input: {
              // Icon at the start of the input field
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
              // Icon at the end of the input field, only show when search is not empty
              endAdornment: search && (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    aria-label="Clear search"
                    onClick={() => setSearch("")}
                    edge="end"
                  >
                    <ClearIcon fontSize="small" sx={{ color: "red" }} />
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />

        {/* Cart */}
        <Tooltip title="Shopping cart" arrow>
          <IconButton
            aria-label="Shopping cart"
            color="inherit"
            component={RouterLink}
            to="/cart"
          >
            <ShoppingCartOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>

        {/* Avatar */}
        {status === "authenticated" ? (
          <>
            <IconButton
              onClick={handleOpenMenu}
              size="small"
              aria-label="Account menu"
              aria-controls={openMenu ? "account-menu" : undefined}
              aria-expanded={openMenu ? "true" : undefined}
              aria-haspopup="true"
              sx={{ p: 0.5 }}
            >
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  fontSize: 13,
                  fontWeight: 600,
                  bgcolor: "primary.main",
                }}
              >
                {user?.name?.charAt(0).toUpperCase() ?? "U"}
              </Avatar>
            </IconButton>

            <Menu
              id="account-menu"
              anchorEl={anchorEl}
              open={openMenu}
              onClose={handleCloseMenu}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              transformOrigin={{ vertical: "top", horizontal: "right" }}
              slotProps={{
                paper: {
                  sx: {
                    mt: 1.25,
                    minWidth: 260,
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 2.5,
                    boxShadow: "0 12px 28px rgba(0, 0, 0, 0.12)",
                  },
                },
                list: { sx: { p: 1 } },
              }}
            >
              {/* Admin section */}
              {isAdmin && (
                <MenuItem
                  onClick={() => {
                    handleCloseMenu();
                    navigate("/dashboard");
                  }}
                  sx={menuItemSx}
                >
                  <ListItemIcon sx={{ minWidth: 34, color: "text.secondary" }}>
                    <DashboardOutlinedIcon fontSize="small" />
                  </ListItemIcon>
                  Dashboard
                </MenuItem>
              )}

              {/* Profile */}
              <MenuItem
                onClick={() => {
                  handleCloseMenu();
                  navigate("/profile");
                }}
                sx={menuItemSx}
              >
                <ListItemIcon sx={{ minWidth: 34, color: "text.secondary" }}>
                  <PersonOutlineOutlinedIcon fontSize="small" />
                </ListItemIcon>
                Profile
              </MenuItem>

              <Divider sx={{ my: 1 }} />

              {/* Logout */}
              <MenuItem
                onClick={handleLogout}
                sx={{ ...menuItemSx, color: "error.main" }}
              >
                <ListItemIcon sx={{ minWidth: 34, color: "error.main" }}>
                  <LogoutOutlinedIcon fontSize="small" />
                </ListItemIcon>
                Logout
              </MenuItem>
            </Menu>
          </>
        ) : (
          <Button
            variant="contained"
            size="small"
            onClick={() => navigate("/login")}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              px: 2,
              boxShadow: "none",
            }}
          >
            Sign in
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
}
