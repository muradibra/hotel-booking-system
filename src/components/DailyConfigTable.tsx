import { useAppDispatch, useAppSelector } from "../hooks";
import DayRow from "./DayRow";
import { setStep, setErrors } from "../features/booking/bookingSlice";
import { selectIsEveryDayHotelSelected } from "../features/booking/bookingSelectors";
import type { BoardTypeCode } from "../types";

const BOARD_TYPE_HINT: Record<BoardTypeCode, string> = {
  FB: "Full Board: you may select both lunch and dinner for each day.",
  HB: "Half Board: choose either lunch OR dinner per day (selecting one clears the other).",
  NB: "No Board: meals are not included for this trip.",
};

export default function DailyConfigTable() {
  const dispatch = useAppDispatch();
  const { config, days } = useAppSelector((s) => s.booking);
  const errors = useAppSelector((s) => s.booking.errors);
  const allHotelsSelected = useAppSelector(selectIsEveryDayHotelSelected);

  const dates = Object.keys(days).sort();
  console.log("days", days);
  console.log("dates", dates);

  const handleBack = () => dispatch(setStep(1));

  const handleContinue = () => {
    if (!allHotelsSelected) {
      dispatch(
        setErrors({
          hotel: "Please select a hotel for every day before continuing.",
        }),
      );
      return;
    }
    dispatch(setErrors({}));
    dispatch(setStep(3));
  };

  return (
    <div className="card space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Daily Selection
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          {BOARD_TYPE_HINT[config.boardType]}
        </p>
      </div>

      {errors.hotel && <p className="text-sm text-red-600">{errors.hotel}</p>}

      <div className="overflow-x-auto -mx-2">
        <table className="w-full text-left min-w-150 px-2">
          <thead>
            <tr className="text-xs uppercase text-slate-500 border-b border-slate-200">
              <th className="py-2 pr-4 font-medium">Date</th>
              <th className="py-2 pr-4 font-medium">Hotel</th>
              <th className="py-2 pr-4 font-medium">Lunch</th>
              <th className="py-2 font-medium">Dinner</th>
            </tr>
          </thead>
          <tbody>
            {dates.map((date) => (
              <DayRow
                key={date}
                date={date}
                dayData={days[date]}
                destination={config.destination}
                boardType={config.boardType}
              />
            ))}
          </tbody>
        </table>
      </div>

      <div className="pt-2 flex justify-between">
        <button
          type="button"
          className="btn-secondary cursor-pointer"
          onClick={handleBack}
        >
          ← Back
        </button>
        <button
          type="button"
          className="btn-primary cursor-pointer"
          onClick={handleContinue}
        >
          View Summary →
        </button>
      </div>
    </div>
  );
}
