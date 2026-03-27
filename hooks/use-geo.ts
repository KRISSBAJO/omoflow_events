"use client";

import { useCallback, useState } from "react";
import { geoService } from "@/services/geo.service";
import type {
  CitiesListResponse,
  CitiesQueryParams,
  CountriesQueryParams,
  CountryRecord,
  CurrencyRecord,
  ResolvedLocationResult,
  ResolveLocationQueryParams,
  StateRecord,
  StatesQueryParams,
} from "@/types/geo";

type CitiesMeta = Omit<CitiesListResponse, "items">;

const DEFAULT_META: CitiesMeta = {
  total: 0,
  page: 1,
  pageSize: 20,
  totalPages: 0,
};

export function useGeo() {
  const [countries, setCountries] = useState<CountryRecord[]>([]);
  const [country, setCountry] = useState<CountryRecord | null>(null);
  const [states, setStates] = useState<StateRecord[]>([]);
  const [cities, setCities] = useState<CitiesListResponse["items"]>([]);
  const [currencies, setCurrencies] = useState<CurrencyRecord[]>([]);
  const [resolvedLocation, setResolvedLocation] =
    useState<ResolvedLocationResult | null>(null);
  const [meta, setMeta] = useState<CitiesMeta>(DEFAULT_META);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const clearError = useCallback(() => {
    setError("");
  }, []);

  const loadCountries = useCallback(async (params: CountriesQueryParams = {}) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await geoService.listCountries(params);
      setCountries(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load countries";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadCountry = useCallback(async (iso2: string) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await geoService.getCountry(iso2);
      setCountry(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load country";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadStates = useCallback(async (params: StatesQueryParams = {}) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await geoService.listStates(params);
      setStates(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load states";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadStatesByCountry = useCallback(async (iso2: string) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await geoService.listStatesByCountry(iso2);
      setStates(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load country states";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadCities = useCallback(async (params: CitiesQueryParams = {}) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await geoService.listCities(params);
      setCities(data.items);
      setMeta({
        total: data.total,
        page: data.page,
        pageSize: data.pageSize,
        totalPages: data.totalPages,
      });
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load cities";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadCurrencies = useCallback(async () => {
    try {
      setError("");
      setIsLoading(true);
      const data = await geoService.listCurrencies();
      setCurrencies(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load currencies";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const resolveLocation = useCallback(
    async (params: ResolveLocationQueryParams) => {
      try {
        setError("");
        setIsLoading(true);
        const data = await geoService.resolveLocation(params);
        setResolvedLocation(data);
        return data;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to resolve location";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  return {
    countries,
    country,
    states,
    cities,
    currencies,
    resolvedLocation,
    meta,
    isLoading,
    error,
    clearError,
    loadCountries,
    loadCountry,
    loadStates,
    loadStatesByCountry,
    loadCities,
    loadCurrencies,
    resolveLocation,
  };
}
