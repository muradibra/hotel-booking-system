import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { buildDateRange } from "../../utils/dateUtils";
import type {
  BookingState,
  BookingConfig,
  DayEntry,
  MealType,
  PersistedBooking,
  Steps,
  FormErrors,
} from "../../types";

const STORAGE_KEY = "hotel-booking-config-v1";

const initialConfig: BookingConfig = {
  citizenship: "",
  startDate: "",
  numDays: 1,
  destination: "",
  boardType: "NB",
};

const initialState: BookingState = {
  config: initialConfig,
  days: {},
  step: 1,
  errors: {},
};

function emptyDay(): DayEntry {
  return { hotelId: null, lunchId: null, dinnerId: null };
}

type ConfigFieldPayload<K extends keyof BookingConfig = keyof BookingConfig> = {
  field: K;
  value: BookingConfig[K];
};

const bookingSlice = createSlice({
  name: "booking",
  initialState,
  reducers: {
    updateConfigField(state, action: PayloadAction<ConfigFieldPayload>) {
      const { field, value } = action.payload;
      state.config[field] = value as never;

      // Resetting destination invalidates any previously chosen hotel/meals
      if (field === "destination") {
        state.days = {};
      }
    },

    generateDays(state) {
      const { startDate, numDays } = state.config;
      const dates = buildDateRange(startDate, numDays);
      const nextDays: BookingState["days"] = {};
      dates.forEach((date) => {
        // preserve existing selections for dates that still exist
        nextDays[date] = state.days[date] || emptyDay();
      });
      state.days = nextDays;
    },

    setHotelForDay(
      state,
      action: PayloadAction<{ date: string; hotelId: number | null }>,
    ) {
      const { date, hotelId } = action.payload;
      if (!state.days[date]) state.days[date] = emptyDay();
      state.days[date].hotelId = hotelId;
    },

    // Applies board-type rules:
    // FB -> lunch and dinner independent, both allowed
    // HB -> lunch and dinner are mutually exclusive (picking one clears the other)
    // NB -> no meals allowed (ignored, dropdowns disabled in UI too)
    setMealForDay(
      state,
      action: PayloadAction<{
        date: string;
        mealType: MealType;
        mealId: number | null;
      }>,
    ) {
      const { date, mealType, mealId } = action.payload;
      const boardType = state.config.boardType;
      if (boardType === "NB") return;

      if (!state.days[date]) state.days[date] = emptyDay();
      const day = state.days[date];

      if (boardType === "HB") {
        if (mealType === "lunch") {
          day.lunchId = mealId;
          if (mealId) day.dinnerId = null;
        } else {
          day.dinnerId = mealId;
          if (mealId) day.lunchId = null;
        }
      } else {
        // FB
        if (mealType === "lunch") day.lunchId = mealId;
        else day.dinnerId = mealId;
      }
    },

    setStep(state, action: PayloadAction<Steps>) {
      state.step = action.payload;
    },

    setErrors(state, action: PayloadAction<FormErrors>) {
      state.errors = action.payload;
    },

    resetBooking() {
      return initialState;
    },

    loadSavedBooking(
      state,
      action: PayloadAction<PersistedBooking | null | undefined>,
    ) {
      const saved = action.payload;
      if (!saved) return;
      state.config = saved.config || initialConfig;
      state.days = saved.days || {};
      state.step = saved.step || 1;
    },
  },
});

export const {
  updateConfigField,
  generateDays,
  setHotelForDay,
  setMealForDay,
  setStep,
  setErrors,
  resetBooking,
  loadSavedBooking,
} = bookingSlice.actions;

export default bookingSlice.reducer;

export function saveBookingToStorage(state: BookingState): boolean {
  try {
    const payload: PersistedBooking = {
      config: state.config,
      days: state.days,
      step: state.step,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch (e) {
    console.error("Failed to save booking", e);
    return false;
  }
}

export function loadBookingFromStorage(): PersistedBooking | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PersistedBooking) : null;
  } catch (e) {
    console.error("Failed to load booking", e);
    return null;
  }
}

export function clearBookingStorage(): void {
  localStorage.removeItem(STORAGE_KEY);
}
