import { hotels, meals } from "../../data/staticData";
import type { RootState } from "../../app/store";
import type { Hotel, Meal, MealType, PriceBreakdown } from "../../types";

function findHotel(destination: string, hotelId: number | null): Hotel | null {
  if (!destination || !hotelId) return null;
  return (hotels[destination] || []).find((h) => h.id === hotelId) || null;
}

function findMeal(
  destination: string,
  mealType: MealType,
  mealId: number | null,
): Meal | null {
  if (!destination || !mealId) return null;
  const list = meals[destination]?.[mealType] || [];
  return list.find((m) => m.id === mealId) || null;
}

export function selectPriceBreakdown(state: RootState): PriceBreakdown {
  const { config, days } = state.booking;
  const destination = config.destination;

  const dates = Object.keys(days).sort();

  const perDay = dates.map((date) => {
    const dayData = days[date];
    const hotel = findHotel(destination, dayData.hotelId);
    const lunch = findMeal(destination, "lunch", dayData.lunchId);
    const dinner = findMeal(destination, "dinner", dayData.dinnerId);

    const dayTotal =
      (hotel?.price || 0) + (lunch?.price || 0) + (dinner?.price || 0);

    return { date, hotel, lunch, dinner, dayTotal };
  });

  const grandTotal = perDay.reduce((sum, d) => sum + d.dayTotal, 0);

  return { perDay, grandTotal };
}

export function selectIsConfigComplete(state: RootState): boolean {
  const { citizenship, startDate, numDays, destination, boardType } =
    state.booking.config;
  return Boolean(
    citizenship && startDate && numDays >= 1 && destination && boardType,
  );
}

export function selectIsEveryDayHotelSelected(state: RootState): boolean {
  const { days } = state.booking;
  const dates = Object.keys(days);
  if (dates.length === 0) return false;
  return dates.every((date) => Boolean(days[date].hotelId));
}
