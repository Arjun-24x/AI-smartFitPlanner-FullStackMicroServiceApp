import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  getActivity,
  getActivityRecommendation,
  getApiError,
} from "../services/api";
import { ACTIVITY_TYPES } from "../constants/activityTypes";

const formatFullDate = (value) => {
  if (!value) {
    return "Not recorded";
  }

  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
};

const getTypeLabel = (value) =>
  ACTIVITY_TYPES.find((type) => type.value === value)?.label || value;

const RecommendationList = ({ title, items }) => {
  if (!items?.length) {
    return null;
  }

  return (
    <Box>
      <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
        {title}
      </Typography>
      <List disablePadding>
        {items.map((item, index) => (
          <ListItem
            key={`${title}-${index}`}
            disableGutters
            sx={{
              alignItems: "flex-start",
              borderTop: index === 0 ? 0 : "1px solid",
              borderColor: "divider",
              py: 1.25,
            }}
          >
            <ListItemText
              primary={item}
              primaryTypographyProps={{ color: "text.secondary" }}
            />
          </ListItem>
        ))}
      </List>
    </Box>
  );
};

const DetailSkeleton = () => (
  <Grid container spacing={3}>
    <Grid size={{ xs: 12, md: 5 }}>
      <Skeleton variant="rounded" height={330} />
    </Grid>
    <Grid size={{ xs: 12, md: 7 }}>
      <Skeleton variant="rounded" height={420} />
    </Grid>
  </Grid>
);

const ActivityDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activity, setActivity] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [recommendationPending, setRecommendationPending] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchActivityDetail = async () => {
      setLoading(true);
      setError("");
      setRecommendationPending(false);

      try {
        const [activityResponse, recommendationResponse] =
          await Promise.allSettled([
            getActivity(id),
            getActivityRecommendation(id),
          ]);

        if (!active) {
          return;
        }

        if (activityResponse.status === "rejected") {
          throw activityResponse.reason;
        }

        setActivity(activityResponse.value.data);

        if (recommendationResponse.status === "fulfilled") {
          setRecommendation(recommendationResponse.value.data);
        } else {
          setRecommendation(null);
          setRecommendationPending(true);
        }
      } catch (detailError) {
        if (active) {
          setError(getApiError(detailError, "Could not load activity details"));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchActivityDetail();

    return () => {
      active = false;
    };
  }, [id]);

  const metrics = useMemo(() => {
    if (!activity?.additionalMetrics) {
      return [];
    }

    return Object.entries(activity.additionalMetrics).filter(
      ([, value]) => value !== null && value !== undefined && value !== "",
    );
  }, [activity]);

  if (loading) {
    return <DetailSkeleton />;
  }

  if (error) {
    return (
      <Alert
        action={
          <Button color="inherit" size="small" onClick={() => navigate("/")}>
            Dashboard
          </Button>
        }
        severity="error"
      >
        {error}
      </Alert>
    );
  }

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        spacing={2}
      >
        <Box>
          <Typography variant="overline" color="primary.main">
            Activity detail
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 900 }}>
            {getTypeLabel(activity.type)}
          </Typography>
        </Box>
        <Button variant="outlined" onClick={() => navigate("/activities")}>
          Back to dashboard
        </Button>
      </Stack>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Paper
            elevation={0}
            sx={{
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
              p: 3,
              height: "100%",
            }}
          >
            <Stack spacing={3}>
              <Stack direction="row" justifyContent="space-between">
                <Chip
                  color="primary"
                  label={getTypeLabel(activity.type)}
                  sx={{ fontWeight: 800 }}
                />
                <Typography color="text.secondary">
                  {formatFullDate(activity.startTime || activity.createdAt)}
                </Typography>
              </Stack>

              <Box>
                <Typography variant="h2" sx={{ fontWeight: 900 }}>
                  {activity.duration || 0}
                </Typography>
                <Typography color="text.secondary">minutes completed</Typography>
              </Box>

              <Divider />

              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="h5" sx={{ fontWeight: 900 }}>
                    {activity.caloriesBurned || 0}
                  </Typography>
                  <Typography color="text.secondary">Calories</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="h5" sx={{ fontWeight: 900 }}>
                    {metrics.length}
                  </Typography>
                  <Typography color="text.secondary">Extra metrics</Typography>
                </Grid>
              </Grid>

              <LinearProgress
                variant="determinate"
                value={Math.min(100, (activity.duration || 0) * 2)}
                sx={{ height: 10, borderRadius: 999 }}
              />

              {metrics.length ? (
                <Stack spacing={1}>
                  {metrics.map(([key, value]) => (
                    <Stack
                      key={key}
                      direction="row"
                      justifyContent="space-between"
                      sx={{
                        borderTop: "1px solid",
                        borderColor: "divider",
                        pt: 1,
                      }}
                    >
                      <Typography color="text.secondary">
                        {key.replace(/([A-Z])/g, " $1")}
                      </Typography>
                      <Typography sx={{ fontWeight: 800 }}>
                        {String(value)}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              ) : null}
            </Stack>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Card
            variant="outlined"
            sx={{
              borderRadius: 2,
              height: "100%",
            }}
          >
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Stack spacing={3}>
                <Box>
                  <Typography variant="overline" color="primary.main">
                    AI coach
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 900 }}>
                    Training recommendation
                  </Typography>
                </Box>

                {recommendationPending ? (
                  <Alert severity="info">
                    The backend accepted this activity. AI recommendations are
                    generated asynchronously, so refresh this page after the AI
                    service processes the activity.
                  </Alert>
                ) : null}

                {recommendation ? (
                  <>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
                        Analysis
                      </Typography>
                      <Typography color="text.secondary">
                        {recommendation.recommendation ||
                          "No written analysis was returned for this session."}
                      </Typography>
                    </Box>

                    <Divider />
                    <RecommendationList
                      title="Improvements"
                      items={recommendation.improvements}
                    />
                    <RecommendationList
                      title="Suggestions"
                      items={recommendation.suggestions}
                    />
                    <RecommendationList
                      title="Safety"
                      items={recommendation.safety}
                    />
                  </>
                ) : null}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
};

export default ActivityDetail;
