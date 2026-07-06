import type { ChangeEvent } from "react";
import { useAppDispatch } from "../hooks";
import { hotels, meals } from "../data/staticData";
import {
  setHotelForDay,
  setMealForDay,
} from "../features/booking/bookingSlice";
import { formatDisplayDate } from "../utils/dateUtils";
import type { BoardTypeCode, DayEntry, MealType } from "../types";

interface DayRowProps {
  date: string;
  dayData: DayEntry;
  destination: string;
  boardType: BoardTypeCode;
}

export default function DayRow({
  date,
  dayData,
  destination,
  boardType,
}: DayRowProps) {
  const dispatch = useAppDispatch();
  const hotelOptions = hotels[destination] || [];
  const lunchOptions = meals[destination]?.lunch || [];
  const dinnerOptions = meals[destination]?.dinner || [];

  const isNB = boardType === "NB";

  const handleHotelChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value ? Number(e.target.value) : null;
    dispatch(setHotelForDay({ date, hotelId: value }));
  };

  const handleMealChange =
    (mealType: MealType) => (e: ChangeEvent<HTMLSelectElement>) => {
      const value = e.target.value ? Number(e.target.value) : null;
      dispatch(setMealForDay({ date, mealType, mealId: value }));
    };

  return (
    <tr className="border-b border-slate-100 last:border-0">
      <td className="py-3 pr-4 align-top">
        <div className="font-medium text-slate-800 text-sm whitespace-nowrap">
          {formatDisplayDate(date)}
        </div>
      </td>
      <td className="py-3 pr-4 align-top">
        <select
          className="input"
          value={dayData.hotelId ?? ""}
          onChange={handleHotelChange}
        >
          <option value="">Select hotel</option>
          {hotelOptions.map((h) => (
            <option key={h.id} value={h.id}>
              {h.name} (${h.price})
            </option>
          ))}
        </select>
      </td>
      <td className="py-3 pr-4 align-top">
        <select
          className="input"
          value={dayData.lunchId ?? ""}
          onChange={handleMealChange("lunch")}
          disabled={isNB}
        >
          <option value="">
            {isNB ? "Not included" : "No lunch selected"}
          </option>
          {lunchOptions.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} (${m.price})
            </option>
          ))}
        </select>
      </td>
      <td className="py-3 align-top">
        <select
          className="input"
          value={dayData.dinnerId ?? ""}
          onChange={handleMealChange("dinner")}
          disabled={isNB}
        >
          <option value="">
            {isNB ? "Not included" : "No dinner selected"}
          </option>
          {dinnerOptions.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} (${m.price})
            </option>
          ))}
        </select>
      </td>
    </tr>
  );
}
