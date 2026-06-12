"use client";

import { useCallback, useEffect, useState } from "react";
import { useDebounce } from "@/hooks/use-debounce";

type UseTableQueryOptions<T> = {
  endpoint: string;
  pageSize?: number;
  buildParams?: (state: TableQueryState) => URLSearchParams;
  onSuccess?: (data: T) => void;
};

export type TableQueryState = {
  page: number;
  search: string;
  [key: string]: string | number;
};

export function useTableQuery<T>({
  endpoint,
  pageSize = 10,
  buildParams,
  onSuccess
}: UseTableQueryOptions<T>) {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  const updateFilter = useCallback((key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({});
    setSearch("");
    setCurrentPage(1);
  }, []);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = buildParams
        ? buildParams({ page: currentPage, search: debouncedSearch, ...filters })
        : new URLSearchParams({
            page: String(currentPage),
            pageSize: String(pageSize),
            search: debouncedSearch
          });

      if (!buildParams) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value) params.set(key, value);
        });
      }

      const response = await fetch(`${endpoint}?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to load data.");

      const payload = (await response.json()) as T;
      setData(payload);
      onSuccess?.(payload);
    } catch (fetchError) {
      setError(fetchError instanceof Error ? fetchError.message : "Failed to load data.");
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, [endpoint, currentPage, debouncedSearch, filters, pageSize, buildParams, onSuccess]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, filters]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  return {
    search,
    setSearch,
    currentPage,
    setCurrentPage,
    filters,
    updateFilter,
    resetFilters,
    data,
    isLoading,
    error,
    refetch: fetchData
  };
}
