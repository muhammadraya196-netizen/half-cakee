"use client";

import { useCallback, useSyncExternalStore } from "react";

export type ToastType = "success" | "error" | "info";

export type Toast = {
  id: string;
  type: ToastType;
  message: string;
};

let toasts: Toast[] = [];
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function addToast(type: ToastType, message: string) {
  const id = `${Date.now()}-${Math.random()}`;
  toasts = [...toasts, { id, type, message }];
  emit();
  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    emit();
  }, 3500);
}

export function useToast() {
  const items = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => toasts,
    () => []
  );

  const toast = useCallback((type: ToastType, message: string) => addToast(type, message), []);

  return { toasts: items, toast, success: (msg: string) => toast("success", msg), error: (msg: string) => toast("error", msg) };
}
