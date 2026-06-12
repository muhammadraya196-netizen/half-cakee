import * as React from "react";
import { cn } from "@/lib/utils";

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "glass-input h-10 w-full rounded-xl px-3 text-sm font-medium outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500",
        props.className
      )}
    />
  );
}
