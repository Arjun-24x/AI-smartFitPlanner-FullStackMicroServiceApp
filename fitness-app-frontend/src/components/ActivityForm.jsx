import {
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useMemo, useState } from "react";
import { ACTIVITY_TYPES } from "../constants/activityTypes";
import { addActivity, getApiError } from "../services/api";

const initialForm = {
  type: "RUNNING",
  duration: "",
  caloriesBurned: "",
  startTime: "",
  distance: "",
  heartRate: "",
  effort: "Moderate",
  notes: "",
};

const compactNumber = (value) => {
  if (value === "") {
    return undefined;
  }

  const number = Number(value);
  return Number.isNaN(number) ? undefined : number;
};

const ActivityForm = ({ onActivityAdded }) => {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const selectedType = useMemo(
    () => ACTIVITY_TYPES.find((type) => type.value === form.type),
    [form.type],
  );

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const additionalMetrics = {
      distanceKm: compactNumber(form.distance),
      averageHeartRate: compactNumber(form.heartRate),
      perceivedEffort: form.effort,
      notes: form.notes.trim() || undefined,
    };

    Object.keys(additionalMetrics).forEach((key) => {
      if (additionalMetrics[key] === undefined) {
        delete additionalMetrics[key];
      }
    });

    const payload = {
      type: form.type,
      duration: Number(form.duration),
      caloriesBurned: Number(form.caloriesBurned),
      startTime: form.startTime ? new Date(form.startTime).toISOString() : null,
      additionalMetrics,
    };

    try {
      const response = await addActivity(payload);
      setForm(initialForm);
      onActivityAdded?.(response.data);
    } catch (submitError) {
      setError(getApiError(submitError, "Could not save this activity"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Paper
      component="form"
      elevation={0}
      onSubmit={handleSubmit}
      sx={{
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        p: { xs: 2, md: 3 },
      }}
    >
      <Stack spacing={2.5}>
        <Box>
          <Typography variant="overline" color="primary.main">
            New session
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>
            Log your training
          </Typography>
        </Box>

        {error ? <Alert severity="error">{error}</Alert> : null}

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <FormControl fullWidth>
            <InputLabel id="activity-type-label">Activity type</InputLabel>
            <Select
              labelId="activity-type-label"
              label="Activity type"
              value={form.type}
              onChange={(event) => updateField("type", event.target.value)}
            >
              {ACTIVITY_TYPES.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  {type.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="Started at"
            type="datetime-local"
            value={form.startTime}
            onChange={(event) => updateField("startTime", event.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Stack>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <TextField
            required
            fullWidth
            inputProps={{ min: 1 }}
            label="Duration"
            type="number"
            value={form.duration}
            helperText="Minutes"
            onChange={(event) => updateField("duration", event.target.value)}
          />
          <TextField
            required
            fullWidth
            inputProps={{ min: 0 }}
            label="Calories"
            type="number"
            value={form.caloriesBurned}
            helperText="Burned"
            onChange={(event) =>
              updateField("caloriesBurned", event.target.value)
            }
          />
        </Stack>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <TextField
            fullWidth
            inputProps={{ min: 0, step: 0.1 }}
            label="Distance"
            type="number"
            value={form.distance}
            helperText="Kilometers, optional"
            onChange={(event) => updateField("distance", event.target.value)}
          />
          <TextField
            fullWidth
            inputProps={{ min: 0 }}
            label="Avg heart rate"
            type="number"
            value={form.heartRate}
            helperText="BPM, optional"
            onChange={(event) => updateField("heartRate", event.target.value)}
          />
        </Stack>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <FormControl fullWidth>
            <InputLabel id="effort-label">Effort</InputLabel>
            <Select
              labelId="effort-label"
              label="Effort"
              value={form.effort}
              onChange={(event) => updateField("effort", event.target.value)}
            >
              <MenuItem value="Easy">Easy</MenuItem>
              <MenuItem value="Moderate">Moderate</MenuItem>
              <MenuItem value="Hard">Hard</MenuItem>
              <MenuItem value="Max effort">Max effort</MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            label="Notes"
            value={form.notes}
            placeholder={`${selectedType?.label || "Workout"} focus, route, sets`}
            onChange={(event) => updateField("notes", event.target.value)}
          />
        </Stack>

        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={submitting}
          sx={{ alignSelf: { sm: "flex-start" }, px: 3 }}
        >
          {submitting ? "Saving..." : "Save activity"}
        </Button>
      </Stack>
    </Paper>
  );
};

export default ActivityForm;
