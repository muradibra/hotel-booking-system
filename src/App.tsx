import { useAppSelector } from "./hooks";
import Stepper from "./components/Stepper";
import ConfigForm from "./components/ConfigForm";
import DailyConfigTable from "./components/DailyConfigTable";
import SummaryView from "./components/SummaryView";

export default function App() {
  const step = useAppSelector((s) => s.booking.step);

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <header className="mb-6 print:hidden">
          <h1 className="text-2xl font-bold text-slate-900">
            Hotel Booking System
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Configure your trip, choose hotels and meals, and see the total cost
            instantly.
          </p>
        </header>

        <div className="print:hidden">
          <Stepper currentStep={step} />
        </div>

        {step === 1 && <ConfigForm />}
        {step === 2 && <DailyConfigTable />}
        {step === 3 && <SummaryView />}
      </div>
    </div>
  );
}
