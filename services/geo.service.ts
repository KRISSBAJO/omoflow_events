import { apiRequest } from "@/lib/api-client";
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

function buildQueryString(
  params: Record<string, string | number | boolean | undefined>,
) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    searchParams.set(key, String(value));
  });

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export const geoService = {
  async listCountries(params: CountriesQueryParams = {}) {
    return apiRequest<CountryRecord[]>(
      `/public/geo/countries${buildQueryString(params)}`,
      {
        method: "GET",
        auth: false,
      },
    );
  },

  async getCountry(iso2: string) {
    return apiRequest<CountryRecord>(`/public/geo/countries/${iso2}`, {
      method: "GET",
      auth: false,
    });
  },

  async listStatesByCountry(iso2: string) {
    return apiRequest<StateRecord[]>(
      `/public/geo/countries/${iso2}/states`,
      {
        method: "GET",
        auth: false,
      },
    );
  },

  async listStates(params: StatesQueryParams = {}) {
    return apiRequest<StateRecord[]>(
      `/public/geo/states${buildQueryString(params)}`,
      {
        method: "GET",
        auth: false,
      },
    );
  },

  async listCities(params: CitiesQueryParams = {}) {
    return apiRequest<CitiesListResponse>(
      `/public/geo/cities${buildQueryString(params)}`,
      {
        method: "GET",
        auth: false,
      },
    );
  },

  async listCurrencies() {
    return apiRequest<CurrencyRecord[]>("/public/geo/currencies", {
      method: "GET",
      auth: false,
    });
  },

  async resolveLocation(params: ResolveLocationQueryParams) {
    return apiRequest<ResolvedLocationResult>(
      `/public/geo/resolve${buildQueryString(params)}`,
      {
        method: "GET",
        auth: false,
      },
    );
  },
};
