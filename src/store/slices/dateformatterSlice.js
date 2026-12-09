import { createSlice } from "@reduxjs/toolkit";
import {
  addCalendarMonthsUtc,
  computeTaskCompletion,
  formatShortDate,
  isFiniteNumber,
  toTimestampMs,
} from "../../utils/analytics/metrics";

const initialState = {
  estimatedDate: "",
  projectDuration: 0,
  completedCount: 0,
  totalCount: 0,
  progress: null,
  budgets: null,
  teams: 0,
  jobEstimatedDate: "",
};

const resolveFormattedDueDate = (startInput, durationMonths, explicitDueAt = null) => {
  if (explicitDueAt) {
    return formatShortDate(explicitDueAt, true) || "Unavailable";
  }
  const startMs = toTimestampMs(startInput);
  const months = Number(durationMonths);
  if (startMs === null || !Number.isFinite(months) || months <= 0) {
    return "Unavailable";
  }
  const dueMs = addCalendarMonthsUtc(startMs, months);
  return dueMs !== null ? formatShortDate(dueMs, true) || "Unavailable" : "Unavailable";
};

const DateformatterSlice = createSlice({
  name: "formatter",
  initialState,
  reducers: {
    getEstimatedDate: (state, action) => {
      const {
        estimatedDate,
        projectDuration,
        dueAt,
        analytics,
        tasks,
        budgets,
        jobEstimatedDate,
        jobDuration,
        jobDueAt,
      } = action.payload || {};

      if (estimatedDate || dueAt) {
        state.estimatedDate = resolveFormattedDueDate(
          estimatedDate,
          projectDuration,
          dueAt
        );
      }

      if (jobEstimatedDate || jobDueAt) {
        state.jobEstimatedDate = resolveFormattedDueDate(
          jobEstimatedDate,
          jobDuration,
          jobDueAt
        );
      }

      if (analytics || Array.isArray(tasks)) {
        const completion = computeTaskCompletion(analytics, tasks);
        state.completedCount = completion.completed;
        state.totalCount = completion.total;
        state.progress = completion.percent; // null when total === 0 (never coerced to 0%)
        if (isFiniteNumber(analytics?.team_size)) {
          state.teams = analytics.team_size;
        }
      }

      if (budgets !== undefined && budgets !== null && Number.isFinite(Number(budgets))) {
        state.budgets = Number(budgets);
      }
    },
  },
});

export const { getEstimatedDate } = DateformatterSlice.actions;
export default DateformatterSlice.reducer;
