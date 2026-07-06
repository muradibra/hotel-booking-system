import type { FormEvent } from "react";
import { useAppDispatch, useAppSelector } from "../hooks";
import { countries, boardTypes } from "../data/staticData";
import {
  updateConfigField,
  generateDays,
  setStep,
  setErrors,
} from "../features/booking/bookingSlice";
import type { BookingConfig, FormErrors } from "../types";

function validate(config: BookingConfig): FormErrors {
  const errors: FormErrors = {};
  if (!config.citizenship)
    errors.citizenship = "Please select your citizenship.";
  if (!config.startDate) errors.startDate = "Please choose a start date.";
  if (!config.numDays || config.numDays < 1) {
    errors.numDays = "Trip length must be at least 1 day.";
  } else if (config.numDays > 30) {
    errors.numDays = "Trip length cannot exceed 30 days.";
  }
  if (!config.destination) errors.destination = "Please select a destination.";
  if (!config.boardType) errors.boardType = "Please select a board type.";
  return errors;
}

export default function ConfigForm() {
  const dispatch = useAppDispatch();
  const config = useAppSelector((s) => s.booking.config);
  const errors = useAppSelector((s) => s.booking.errors);

  const handleChange = <K extends keyof BookingConfig>(
    field: K,
    value: BookingConfig[K],
  ) => {
    dispatch(updateConfigField({ field, value }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validation = validate(config);
    dispatch(setErrors(validation));
    if (Object.keys(validation).length > 0) return;

    dispatch(generateDays());
    dispatch(setStep(2));
  };

  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    <form onSubmit={handleSubmit} className="card space-y-5">
      <h2 className="text-lg font-semibold text-slate-900">
        Trip Configuration
      </h2>

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label className="label" htmlFor="citizenship">
            Citizenship
          </label>
          <select
            id="citizenship"
            className="input"
            value={config.citizenship}
            onChange={(e) => handleChange("citizenship", e.target.value)}
          >
            <option value="">Select country of origin</option>
            {countries.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.citizenship && (
            <p className="text-xs text-red-600 mt-1">{errors.citizenship}</p>
          )}
        </div>

        <div>
          <label className="label" htmlFor="destination">
            Destination Country
          </label>
          <select
            id="destination"
            className="input"
            value={config.destination}
            onChange={(e) => handleChange("destination", e.target.value)}
          >
            <option value="">Select destination</option>
            {countries.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.destination && (
            <p className="text-xs text-red-600 mt-1">{errors.destination}</p>
          )}
        </div>

        <div>
          <label className="label" htmlFor="startDate">
            Trip Start Date
          </label>
          <input
            id="startDate"
            type="date"
            min={todayIso}
            className="input"
            value={config.startDate}
            onChange={(e) => handleChange("startDate", e.target.value)}
          />
          {errors.startDate && (
            <p className="text-xs text-red-600 mt-1">{errors.startDate}</p>
          )}
        </div>

        <div>
          <label className="label" htmlFor="numDays">
            Number of Days
          </label>
          <input
            id="numDays"
            type="number"
            min={1}
            max={30}
            className="input"
            value={config.numDays}
            onChange={(e) => handleChange("numDays", Number(e.target.value))}
          />
          {errors.numDays && (
            <p className="text-xs text-red-600 mt-1">{errors.numDays}</p>
          )}
        </div>
      </div>

      <div>
        <span className="label">Board Type</span>
        <div className="flex flex-wrap gap-3">
          {boardTypes.map((bt) => (
            <label
              key={bt.code}
              className={`flex items-center gap-2 border rounded-lg px-4 py-2 cursor-pointer text-sm
                ${config.boardType === bt.code ? "border-brand-600 bg-brand-50 text-brand-700" : "border-slate-300 text-slate-600"}`}
            >
              <input
                type="radio"
                name="boardType"
                value={bt.code}
                checked={config.boardType === bt.code}
                onChange={(e) =>
                  handleChange(
                    "boardType",
                    e.target.value as BookingConfig["boardType"],
                  )
                }
                className="accent-brand-600"
              />
              <span className="font-medium">{bt.code}</span>
              <span className="text-slate-500">{bt.name}</span>
            </label>
          ))}
        </div>
        {errors.boardType && (
          <p className="text-xs text-red-600 mt-1">{errors.boardType}</p>
        )}
      </div>

      <div className="pt-2 flex justify-end">
        <button type="submit" className="btn-primary cursor-pointer">
          Continue to Daily Selection →
        </button>
      </div>
    </form>
  );
}
