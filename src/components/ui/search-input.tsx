"use client";

import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

type SearchInputProps = React.InputHTMLAttributes<HTMLInputElement>;

export function SearchInput({ className, ...props }: SearchInputProps) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
      <input
        {...props}
        className={cn(
          "glass-input h-10 w-full rounded-xl pl-10 pr-4 text-sm font-medium outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500",
          className
        )}
      />
    </div>
  );
}
