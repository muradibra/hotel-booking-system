export interface Country {
  id: number;
  name: string;
}

export interface Hotel {
  id: number;
  name: string;
  price: number;
}

export type BoardTypeCode = "FB" | "HB" | "NB";

export interface BoardType {
  code: BoardTypeCode;
  name: string;
}

export interface Meal {
  id: number;
  name: string;
  price: number;
}

export type MealType = "lunch" | "dinner";

export type HotelsByCountry = Record<string, Hotel[]>;

export type MealsByCountry = Record<string, { dinner: Meal[]; lunch: Meal[] }>;

/** Per-day user selections. IDs are null when nothing is selected yet. */
export interface DayEntry {
  hotelId: number | null;
  lunchId: number | null;
  dinnerId: number | null;
}

/** Map of ISO date string (YYYY-MM-DD) -> that day's selections. */
export type DaysState = Record<string, DayEntry>;

export interface BookingConfig {
  citizenship: string;
  startDate: string;
  numDays: number;
  destination: string;
  boardType: BoardTypeCode;
}

export type Steps = 1 | 2 | 3;

export type FormErrors = Record<string, string>;

export interface BookingState {
  config: BookingConfig;
  days: DaysState;
  step: Steps;
  errors: FormErrors;
}

/** Persisted shape used for save/load-from-localStorage. */
export interface PersistedBooking {
  config: BookingConfig;
  days: DaysState;
  step: Steps;
}

export interface DayPriceBreakdown {
  date: string;
  hotel: Hotel | null;
  lunch: Meal | null;
  dinner: Meal | null;
  dayTotal: number;
}

export interface PriceBreakdown {
  perDay: DayPriceBreakdown[];
  grandTotal: number;
}
