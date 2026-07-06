import { useAppDispatch, useAppSelector } from "../hooks";
import { boardTypes } from "../data/staticData";
import { selectPriceBreakdown } from "../features/booking/bookingSelectors";
import { formatDisplayDate } from "../utils/dateUtils";
import {
  setStep,
  resetBooking,
  saveBookingToStorage,
  loadBookingFromStorage,
  loadSavedBooking,
} from "../features/booking/bookingSlice";
import Swal from "sweetalert2";

export default function SummaryView() {
  const dispatch = useAppDispatch();
  const booking = useAppSelector((s) => s.booking);
  const { config } = booking;
  const { perDay, grandTotal } = useAppSelector(selectPriceBreakdown);

  const boardTypeName =
    boardTypes.find((b) => b.code === config.boardType)?.name ||
    config.boardType;

  const handleBack = () => dispatch(setStep(2));

  const handleSave = () => {
    const ok = saveBookingToStorage(booking);
    if (ok)
      Swal.fire({
        title: "Success!",
        text: "Booking configuration saved to this browser.",
        icon: "success",
      });
  };

  const handleLoad = () => {
    const saved = loadBookingFromStorage();
    if (!saved) {
      Swal.fire({
        title: "Error!",
        text: "No saved booking found.",
        icon: "error",
      });
      return;
    }
    dispatch(loadSavedBooking(saved));
  };

  const handleNewBooking = () => {
    Swal.fire({
      title: "Start a new booking?",
      text: "Current selections will be cleared.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes",
    }).then((result) => {
      if (result.isConfirmed) dispatch(resetBooking());
    });
  };

  const handlePrint = () => window.print();

  return (
    <div className="space-y-6">
      <div className="card space-y-3 print:shadow-none">
        <h2 className="text-lg font-semibold text-slate-900">
          Configuration Summary
        </h2>
        <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
          <div className="flex justify-between sm:block">
            <dt className="text-slate-500">Citizenship</dt>
            <dd className="font-medium text-slate-800">{config.citizenship}</dd>
          </div>
          <div className="flex justify-between sm:block">
            <dt className="text-slate-500">Destination</dt>
            <dd className="font-medium text-slate-800">{config.destination}</dd>
          </div>
          <div className="flex justify-between sm:block">
            <dt className="text-slate-500">Dates</dt>
            <dd className="font-medium text-slate-800">
              {formatDisplayDate(config.startDate)} · {config.numDays} day
              {config.numDays > 1 ? "s" : ""}
            </dd>
          </div>
          <div className="flex justify-between sm:block">
            <dt className="text-slate-500">Board Type</dt>
            <dd className="font-medium text-slate-800">
              {config.boardType} — {boardTypeName}
            </dd>
          </div>
        </dl>
      </div>

      <div className="card space-y-3 print:shadow-none">
        <h2 className="text-lg font-semibold text-slate-900">
          Daily Selections & Pricing
        </h2>
        <div className="overflow-x-auto -mx-2">
          <table className="w-full text-left min-w-150 px-2 text-sm">
            <thead>
              <tr className="text-xs uppercase text-slate-500 border-b border-slate-200">
                <th className="py-2 pr-4 font-medium">Date</th>
                <th className="py-2 pr-4 font-medium">Hotel</th>
                <th className="py-2 pr-4 font-medium">Lunch</th>
                <th className="py-2 pr-4 font-medium">Dinner</th>
                <th className="py-2 font-medium text-right">Day Total</th>
              </tr>
            </thead>
            <tbody>
              {perDay.map((d) => (
                <tr
                  key={d.date}
                  className="border-b border-slate-100 last:border-0"
                >
                  <td className="py-2 pr-4 whitespace-nowrap">
                    {formatDisplayDate(d.date)}
                  </td>
                  <td className="py-2 pr-4">
                    {d.hotel ? `${d.hotel.name} ($${d.hotel.price})` : "—"}
                  </td>
                  <td className="py-2 pr-4">
                    {d.lunch ? `${d.lunch.name} ($${d.lunch.price})` : "—"}
                  </td>
                  <td className="py-2 pr-4">
                    {d.dinner ? `${d.dinner.name} ($${d.dinner.price})` : "—"}
                  </td>
                  <td className="py-2 text-right font-medium">${d.dayTotal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end pt-3 border-t border-slate-200">
          <div className="text-right">
            <div className="text-sm text-slate-500">Grand Total</div>
            <div className="text-2xl font-bold text-brand-700">
              ${grandTotal}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 justify-between print:hidden">
        <button
          type="button"
          className="btn-secondary cursor-pointer"
          onClick={handleBack}
        >
          ← Back
        </button>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="btn-secondary cursor-pointer"
            onClick={handleLoad}
          >
            Load Saved
          </button>
          <button
            type="button"
            className="btn-secondary cursor-pointer"
            onClick={handleSave}
          >
            Save Booking
          </button>
          <button
            type="button"
            className="btn-secondary cursor-pointer"
            onClick={handlePrint}
          >
            Print / Export PDF
          </button>
          <button
            type="button"
            className="btn-primary cursor-pointer"
            onClick={handleNewBooking}
          >
            New Booking
          </button>
        </div>
      </div>
    </div>
  );
}
