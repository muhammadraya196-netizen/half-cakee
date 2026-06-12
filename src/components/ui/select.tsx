import * as React from "react";
import { cn } from "@/lib/utils";

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
};

export function Select({ className, label, children, id, ...props }: SelectProps) {
  const selectId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="section-label">
          {label}
        </label>
      )}
      <select
        id={selectId}
        {...props}
        className={cn(
          "glass-input h-10 w-full cursor-pointer rounded-xl px-3 text-sm font-medium outline-none transition-all duration-300",
          className
        )}
      >
        {children}
      </select>
    </div>
  );
}
