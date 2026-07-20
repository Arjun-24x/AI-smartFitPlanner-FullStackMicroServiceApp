import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Container,
  CssBaseline,
  Grid,
  LinearProgress,
  Paper,
  Stack,
  ThemeProvider,
  Typography,
  createTheme,
} from "@mui/material";
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AuthContext } from "react-oauth2-code-pkce";
import { useDispatch } from "react-redux";
import {
  BrowserRouter as Router,
  NavLink,
  Navigate,
  Route,
  Routes,
} from "react-router";
import "./App.css";
import heroImage from "./assets/hero.png";
import ActivityDetail from "./components/ActivityDetail";
import ActivityForm from "./components/ActivityForm";
import ActivityList from "./components/ActivityList";
import { getActivities, getApiError } from "./services/api";
import { logout as clearAuth, setCredentials } from "./store/authSlice";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#0f766e",
      dark: "#115e59",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#7c3aed",
    },
    success: {
      main: "#2f855a",
    },
    warning: {
      main: "#d97706",
    },
    error: {
      main: "#dc2626",
    },
    background: {
      default: "#f7f8f5",
      paper: "#ffffff",
    },
    text: {
      primary: "#18201f",
      secondary: "#64706d",
    },
  },
  shape: {
    borderRadius: 8,
  },
  typography: {
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: { letterSpacing: 0 },
    h2: { letterSpacing: 0 },
    h3: { letterSpacing: 0 },
    h4: { letterSpacing: 0 },
    h5: { letterSpacing: 0 },
    h6: { letterSpacing: 0 },
    button: {
      fontWeight: 800,
      textTransform: "none",
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderColor: "#dde4df",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
  },
});

const getDisplayName = (user) => {
  const fullName = [user?.given_name, user?.family_name]
    .filter(Boolean)
    .join(" ");

  return fullName || user?.name || user?.email || "Athlete";
};

const getInitials = (name) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const calculateStats = (activities) => {
  const totals = activities.reduce(
    (accumulator, activity) => {
      accumulator.duration += activity.duration || 0;
      accumulator.calories += activity.caloriesBurned || 0;
      accumulator.countByType[activity.type] =
        (accumulator.countByType[activity.type] || 0) + 1;
      return accumulator;
    },
    { duration: 0, calories: 0, countByType: {} },
  );

  const favoriteType = Object.entries(totals.countByType).sort(
    (first, second) => second[1] - first[1],
  )[0]?.[0];

  return {
    sessions: activities.length,
    duration: totals.duration,
    calories: totals.calories,
    favoriteType: favoriteType ? favoriteType.replace("_", " ") : "None yet",
  };
};

const StatCard = ({ label, value, helper }) => (
  <Paper
    elevation={0}
    sx={{
      border: "1px solid",
      borderColor: "divider",
      borderRadius: 2,
      p: 2.5,
      height: "100%",
    }}
  >
    <Typography color="text.secondary" variant="body2">
      {label}
    </Typography>
    <Typography variant="h4" sx={{ fontWeight: 900, mt: 1 }}>
      {value}
    </Typography>
    <Typography color="text.secondary" variant="body2" sx={{ mt: 1 }}>
      {helper}
    </Typography>
  </Paper>
);

const DashboardPage = ({
  activities,
  loading,
  error,
  onActivityAdded,
  onRefresh,
  user,
}) => {
  const stats = useMemo(() => calculateStats(activities), [activities]);
  const latest = activities[0];
  const displayName = getDisplayName(user);

  return (
    <Stack spacing={3}>
      <Paper
        elevation={0}
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          overflow: "hidden",
        }}
      >
        <Grid container>
          <Grid size={{ xs: 12, md: 7 }}>
            <Box sx={{ p: { xs: 3, md: 4 } }}>
              <Chip
                color="primary"
                label="Today"
                size="small"
                sx={{ fontWeight: 800, mb: 2 }}
              />
              <Typography variant="h3" sx={{ fontWeight: 950, maxWidth: 620 }}>
                Train with clear feedback, {displayName.split(" ")[0]}.
              </Typography>
              <Typography
                color="text.secondary"
                sx={{ mt: 2, maxWidth: 620, fontSize: 18 }}
              >
                Log your workouts, track training volume, and open each session
                for AI recommendations from the Java backend.
              </Typography>
            </Box>
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <Box
              sx={{
                minHeight: { xs: 220, md: "100%" },
                backgroundColor: "#102522",
                backgroundImage: `linear-gradient(90deg, rgba(16,37,34,0.84), rgba(16,37,34,0.24)), url(${heroImage})`,
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                backgroundSize: "cover",
              }}
            />
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Sessions"
            value={stats.sessions}
            helper="Activities recorded"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Minutes"
            value={stats.duration}
            helper="Total training time"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Calories"
            value={stats.calories}
            helper="Estimated burn"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Top mode"
            value={stats.favoriteType}
            helper="Most frequent activity"
          />
        </Grid>
      </Grid>

      {loading ? <LinearProgress sx={{ borderRadius: 999 }} /> : null}

      {latest ? (
        <Alert severity="success" sx={{ alignItems: "center" }}>
          Latest session: {latest.type.replace("_", " ")} for{" "}
          {latest.duration || 0} minutes and {latest.caloriesBurned || 0}{" "}
          calories.
        </Alert>
      ) : null}

      <Grid container spacing={3} alignItems="flex-start">
        <Grid size={{ xs: 12, lg: 4 }}>
          <ActivityForm onActivityAdded={onActivityAdded} />
        </Grid>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={2}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              spacing={1}
            >
              <Box>
                <Typography variant="overline" color="primary.main">
                  Activity feed
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 900 }}>
                  Recent training
                </Typography>
              </Box>
              <Button variant="outlined" onClick={onRefresh}>
                Refresh
              </Button>
            </Stack>
            <ActivityList
              activities={activities}
              error={error}
              loading={loading}
              onRefresh={onRefresh}
            />
          </Stack>
        </Grid>
      </Grid>
    </Stack>
  );
};

const AppShell = ({ children, user, onLogout }) => {
  const displayName = getDisplayName(user);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Box
        component="header"
        sx={{
          bgcolor: "background.paper",
          borderBottom: "1px solid",
          borderColor: "divider",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <Container maxWidth="xl">
          <Stack
            alignItems="center"
            direction="row"
            justifyContent="space-between"
            spacing={2}
            sx={{ minHeight: 76 }}
          >
            <Stack alignItems="center" direction="row" spacing={1.5}>
              <Avatar
                sx={{
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                  fontWeight: 900,
                }}
              >
                FT
              </Avatar>
              <Box>
                <Typography sx={{ fontWeight: 900 }}>Fitness Tracker</Typography>
                <Typography color="text.secondary" variant="caption">
                  Java microservices frontend
                </Typography>
              </Box>
            </Stack>

            <Stack
              alignItems="center"
              direction="row"
              spacing={1}
              sx={{ display: { xs: "none", md: "flex" } }}
            >
              <Button component={NavLink} to="/activities">
                Dashboard
              </Button>
            </Stack>

            <Stack alignItems="center" direction="row" spacing={1.5}>
              <Avatar sx={{ bgcolor: "#f59e0b", fontWeight: 900 }}>
                {getInitials(displayName)}
              </Avatar>
              <Box sx={{ display: { xs: "none", sm: "block" } }}>
                <Typography sx={{ fontWeight: 800 }}>{displayName}</Typography>
                <Typography color="text.secondary" variant="caption">
                  Signed in
                </Typography>
              </Box>
              <Button color="inherit" variant="outlined" onClick={onLogout}>
                Logout
              </Button>
            </Stack>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ py: { xs: 2, md: 4 } }}>
        {children}
      </Container>
    </Box>
  );
};

const LoginScreen = ({ onLogin }) => (
  <Box
    sx={{
      minHeight: "100vh",
      bgcolor: "background.default",
      display: "grid",
      placeItems: "center",
      p: 2,
    }}
  >
    <Paper
      elevation={0}
      sx={{
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        maxWidth: 1100,
        overflow: "hidden",
        width: "100%",
      }}
    >
      <Grid container>
        <Grid size={{ xs: 12, md: 6 }}>
          <Box sx={{ p: { xs: 3, md: 6 } }}>
            <Chip
              color="primary"
              label="Fitness Tracker"
              sx={{ fontWeight: 900, mb: 3 }}
            />
            <Typography variant="h2" sx={{ fontWeight: 950 }}>
              Your training cockpit is ready.
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 2, fontSize: 18 }}>
              Sign in with Keycloak to manage workouts, measure progress, and
              review AI coaching feedback from your backend services.
            </Typography>
            <Button
              onClick={onLogin}
              size="large"
              variant="contained"
              sx={{ mt: 4, px: 4 }}
            >
              Login
            </Button>
          </Box>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Box
            sx={{
              minHeight: { xs: 260, md: "100%" },
              backgroundColor: "#102522",
              backgroundImage: `linear-gradient(180deg, rgba(16,37,34,0.2), rgba(16,37,34,0.82)), url(${heroImage})`,
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
              backgroundSize: "cover",
            }}
          />
        </Grid>
      </Grid>
    </Paper>
  </Box>
);

function App() {
  const { token, tokenData, logIn, logOut } = useContext(AuthContext);
  const dispatch = useDispatch();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const currentUser = tokenData || JSON.parse(localStorage.getItem("user"));
  const authReady = Boolean(token);

  const fetchActivities = useCallback(async () => {
    if (!token) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await getActivities();
      const sortedActivities = [...response.data].sort(
        (first, second) =>
          new Date(second.startTime || second.createdAt || 0) -
          new Date(first.startTime || first.createdAt || 0),
      );
      setActivities(sortedActivities);
    } catch (fetchError) {
      setError(getApiError(fetchError, "Could not load activities"));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      const user = tokenData || {};
      dispatch(setCredentials({ token, user }));

      if (user.sub) {
        localStorage.setItem("userId", user.sub);
      }
    }
  }, [dispatch, token, tokenData]);

  useEffect(() => {
    if (token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchActivities();
    }
  }, [fetchActivities, token]);

  const handleActivityAdded = (newActivity) => {
    setActivities((current) =>
      [newActivity, ...current].sort(
        (first, second) =>
          new Date(second.startTime || second.createdAt || 0) -
          new Date(first.startTime || first.createdAt || 0),
      ),
    );
  };

  const handleLogout = () => {
    setActivities([]);
    dispatch(clearAuth());
    logOut();
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        {!token ? (
          <LoginScreen onLogin={() => logIn()} />
        ) : !authReady ? (
          <Box sx={{ p: 3 }}>
            <LinearProgress />
          </Box>
        ) : (
          <AppShell user={currentUser} onLogout={handleLogout}>
            <Routes>
              <Route
                path="/activities"
                element={
                  <DashboardPage
                    activities={activities}
                    error={error}
                    loading={loading}
                    onActivityAdded={handleActivityAdded}
                    onRefresh={fetchActivities}
                    user={currentUser}
                  />
                }
              />
              <Route path="/activities/:id" element={<ActivityDetail />} />
              <Route path="/" element={<Navigate to="/activities" replace />} />
              <Route
                path="*"
                element={<Navigate to="/activities" replace />}
              />
            </Routes>
          </AppShell>
        )}
      </Router>
    </ThemeProvider>
  );
}

export default App;
