import type { Steps } from "../types";

interface StepDef {
  id: Steps;
  label: string;
}

const STEPS: StepDef[] = [
  { id: 1, label: "Trip Details" },
  { id: 2, label: "Daily Selection" },
  { id: 3, label: "Summary" },
];

interface StepperProps {
  currentStep: Steps;
}

export default function Stepper({ currentStep }: StepperProps) {
  return (
    <ol className="flex items-center w-full mb-8">
      {STEPS.map((step, idx) => {
        const isActive = step.id === currentStep;
        const isDone = step.id < currentStep;
        return (
          <li key={step.id} className="flex items-center flex-1 last:flex-none">
            <div className="flex items-center gap-2">
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold shrink-0
                  ${isActive ? "bg-brand-600 text-white" : isDone ? "bg-brand-100 text-brand-700" : "bg-slate-200 text-slate-500"}`}
              >
                {isDone ? "✓" : step.id}
              </div>
              <span
                className={`text-sm font-medium hidden sm:inline ${
                  isActive ? "text-slate-900" : "text-slate-500"
                }`}
              >
                {step.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-3 ${isDone ? "bg-brand-500" : "bg-slate-200"}`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
