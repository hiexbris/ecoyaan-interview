import React from 'react';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

interface StepperProps {
  currentStep: number;
}

const steps = [
  { label: 'Cart', number: 1 },
  { label: 'Shipping', number: 2 },
  { label: 'Payment', number: 3 },
];

export function Stepper({ currentStep }: StepperProps) {
  return (
    <div className="w-full flex items-center mb-8 px-2 md:px-0">
      {steps.map((step, index) => {
        const isCompleted = currentStep > step.number;
        const isCurrent = currentStep === step.number;
        
        return (
          <React.Fragment key={step.number}>
            <div className="flex flex-col items-center relative z-10">
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300",
                  isCompleted ? "bg-emerald-600 text-white" : 
                  isCurrent ? "bg-emerald-100 text-emerald-700 border-2 border-emerald-600" : 
                  "bg-slate-100 text-slate-400 border-2 border-slate-200"
                )}
              >
                {isCompleted ? <Check className="w-5 h-5" /> : step.number}
              </div>
              <span 
                className={cn(
                  "absolute -bottom-6 text-xs font-medium whitespace-nowrap",
                  isCurrent ? "text-slate-900" : "text-slate-500"
                )}
              >
                {step.label}
              </span>
            </div>
            
            {/* Connector Line */}
            {index < steps.length - 1 && (
              <div className="flex-1 h-1 mx-2 bg-slate-200 rounded-full overflow-hidden">
                <div 
                   className="h-full bg-emerald-600 transition-all duration-500 ease-in-out"
                   style={{ width: isCompleted ? '100%' : '0%' }}
                />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
