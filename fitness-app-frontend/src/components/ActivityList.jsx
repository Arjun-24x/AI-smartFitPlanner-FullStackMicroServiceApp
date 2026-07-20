import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Grid,
  LinearProgress,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import { useMemo } from "react";
import { useNavigate } from "react-router";
import { ACTIVITY_TYPES } from "../constants/activityTypes";

const activityTone = {
  RUNNING: "primary",
  WALKING: "success",
  CYCLING: "info",
  WEIGHT_TRAINING: "warning",
  YOGA: "secondary",
  HIIT: "error",
  CARDIO: "primary",
  STRENTHING: "warning",
  OTHERS: "default",
};

const formatDate = (value) => {
  if (!value) {
    return "No date recorded";
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
};

const getTypeLabel = (value) =>
  ACTIVITY_TYPES.find((type) => type.value === value)?.label || value;

const ActivitySkeleton = () => (
  <Grid container spacing={2}>
    {[1, 2, 3].map((item) => (
      <Grid key={item} size={{ xs: 12, md: 4 }}>
        <Card variant="outlined" sx={{ borderRadius: 2 }}>
          <CardContent>
            <Skeleton width="42%" height={28} />
            <Skeleton width="90%" />
            <Skeleton width="70%" />
            <Skeleton variant="rounded" height={8} sx={{ mt: 2 }} />
          </CardContent>
        </Card>
      </Grid>
    ))}
  </Grid>
);

const ActivityList = ({ activities, loading, error, onRefresh }) => {
  const navigate = useNavigate();

  const maxCalories = useMemo(
    () =>
      activities.reduce(
        (largest, activity) => Math.max(largest, activity.caloriesBurned || 0),
        1,
      ),
    [activities],
  );

  if (loading) {
    return <ActivitySkeleton />;
  }

  if (error) {
    return (
      <Alert
        action={
          <Button color="inherit" size="small" onClick={onRefresh}>
            Retry
          </Button>
        }
        severity="error"
      >
        {error}
      </Alert>
    );
  }

  if (!activities.length) {
    return (
      <Box
        sx={{
          border: "1px dashed",
          borderColor: "divider",
          borderRadius: 2,
          p: { xs: 3, md: 5 },
          textAlign: "center",
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 800 }}>
          No activities yet
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Log your first session to unlock the AI training recommendation flow.
        </Typography>
      </Box>
    );
  }

  return (
    <Grid container spacing={2}>
      {activities.map((activity) => {
        const progress = Math.min(
          100,
          Math.round(((activity.caloriesBurned || 0) / maxCalories) * 100),
        );

        return (
          <Grid key={activity.id} size={{ xs: 12, md: 6, xl: 4 }}>
            <Card
              variant="outlined"
              sx={{
                borderRadius: 2,
                height: "100%",
                transition: "transform 160ms ease, box-shadow 160ms ease",
                "&:hover": {
                  boxShadow: "0 16px 40px rgba(15, 23, 42, 0.12)",
                  transform: "translateY(-2px)",
                },
              }}
            >
              <CardActionArea
                onClick={() => navigate(`/activities/${activity.id}`)}
                sx={{ height: "100%", alignItems: "stretch" }}
              >
                <CardContent sx={{ height: "100%" }}>
                  <Stack spacing={2} sx={{ height: "100%" }}>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      spacing={1}
                    >
                      <Chip
                        color={activityTone[activity.type] || "default"}
                        label={getTypeLabel(activity.type)}
                        size="small"
                        sx={{ fontWeight: 700 }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        {formatDate(activity.startTime || activity.createdAt)}
                      </Typography>
                    </Stack>

                    <Box>
                      <Typography variant="h5" sx={{ fontWeight: 900 }}>
                        {activity.duration || 0} min
                      </Typography>
                      <Typography color="text.secondary">
                        {activity.caloriesBurned || 0} calories burned
                      </Typography>
                    </Box>

                    <Box sx={{ mt: "auto" }}>
                      <LinearProgress
                        variant="determinate"
                        value={progress}
                        sx={{
                          height: 8,
                          borderRadius: 999,
                          bgcolor: "action.hover",
                        }}
                      />
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        sx={{ mt: 1 }}
                      >
                        <Typography variant="caption" color="text.secondary">
                          Intensity
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Open details
                        </Typography>
                      </Stack>
                    </Box>
                  </Stack>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        );
      })}
    </Grid>
  );
};

export default ActivityList;
