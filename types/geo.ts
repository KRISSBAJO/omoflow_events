export interface CountryRecord {
  id?: string;
  iso2: string;
  iso3?: string | null;
  name: string;
  region?: string | null;
  currencyCode?: string | null;
  phoneCode?: string | null;
  isActive?: boolean;
  states?: StateRecord[];
}

export interface StateRecord {
  id?: string;
  code: string;
  name: string;
  isActive?: boolean;
  country?: CountryRecord | null;
}

export interface CityRecord {
  id?: string;
  name: string;
  normalizedName?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  population?: number | null;
  timezone?: string | null;
  isActive?: boolean;
  country?: CountryRecord | null;
  stateRegion?: StateRecord | null;
}

export interface CurrencyRecord {
  id?: string;
  code: string;
  name?: string | null;
  symbol?: string | null;
  isActive?: boolean;
}

export interface CountriesQueryParams {
  activeOnly?: boolean;
  region?: string;
  q?: string;
}

export interface StatesQueryParams {
  countryCode?: string;
  q?: string;
}

export interface CitiesQueryParams {
  countryCode?: string;
  stateCode?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}

export interface ResolveLocationQueryParams {
  lat: number;
  lng: number;
}

export interface CitiesListResponse {
  items: CityRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ResolvedLocationResult {
  lat: number;
  lng: number;
  matchedCity: string;
  matchedState?: string | null;
  matchedStateCode?: string | null;
  matchedCountry: string;
  matchedCountryCode: string;
  timezone?: string | null;
  distanceKm?: number | null;
}
