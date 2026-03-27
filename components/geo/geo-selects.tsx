"use client";

import { useEffect, useMemo, useState } from "react";
import { Globe2, Landmark, MapPinned, Search } from "lucide-react";

import { useGeo } from "@/hooks/use-geo";
import type { CitiesQueryParams, CityRecord, CountryRecord, CurrencyRecord, StateRecord } from "@/types/geo";

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

type FieldShellProps = {
  label: string;
  description?: string;
  children: React.ReactNode;
};

function FieldShell({ label, description, children }: FieldShellProps) {
  return (
    <div className="space-y-2">
      <div>
        <label className="text-sm font-medium text-slate-700">{label}</label>
        {description ? (
          <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
        ) : null}
      </div>
      {children}
    </div>
  );
}

type SearchableSelectProps = {
  label: string;
  description?: string;
  placeholder: string;
  searchPlaceholder: string;
  icon: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  options: Array<{
    value: string;
    label: string;
    meta?: string;
  }>;
  disabled?: boolean;
  emptyText: string;
};

function SearchableSelect({
  label,
  description,
  placeholder,
  searchPlaceholder,
  icon,
  value,
  onChange,
  search,
  onSearchChange,
  options,
  disabled = false,
  emptyText,
}: SearchableSelectProps) {
  return (
    <FieldShell label={label} description={description}>
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            disabled={disabled}
            className="w-full rounded-2xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-[#6D28FF] disabled:cursor-not-allowed disabled:bg-slate-100"
          />
        </div>

        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6D28FF]">
            {icon}
          </span>
          <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            className={cx(
              "w-full appearance-none rounded-2xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-[#6D28FF]",
              "disabled:cursor-not-allowed disabled:bg-slate-100",
            )}
          >
            <option value="">{placeholder}</option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.meta ? `${option.label} - ${option.meta}` : option.label}
              </option>
            ))}
          </select>
        </div>

        {!options.length ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs text-slate-500">
            {emptyText}
          </div>
        ) : null}
      </div>
    </FieldShell>
  );
}

type CountrySelectProps = {
  value: string;
  onChange: (value: string) => void;
  onSelect?: (country: CountryRecord | null) => void;
  label?: string;
  description?: string;
};

export function CountrySelect({
  value,
  onChange,
  onSelect,
  label = "Country",
  description = "Select an active country reference.",
}: CountrySelectProps) {
  const { countries, loadCountries } = useGeo();
  const [search, setSearch] = useState("");

  useEffect(() => {
    void loadCountries({ q: search || undefined });
  }, [search, loadCountries]);

  const options = useMemo(
    () =>
      countries.map((country) => ({
        value: country.iso2,
        label: country.name,
        meta: country.iso2,
      })),
    [countries],
  );

  useEffect(() => {
    onSelect?.(countries.find((country) => country.iso2 === value) ?? null);
  }, [countries, onSelect, value]);

  return (
    <SearchableSelect
      label={label}
      description={description}
      placeholder="Choose a country"
      searchPlaceholder="Search countries"
      icon={<Globe2 className="h-4 w-4" />}
      value={value}
      onChange={onChange}
      search={search}
      onSearchChange={setSearch}
      options={options}
      emptyText="No countries match the current query."
    />
  );
}

type StateSelectProps = {
  countryCode?: string;
  value: string;
  onChange: (value: string) => void;
  onSelect?: (state: StateRecord | null) => void;
  label?: string;
  description?: string;
};

export function StateSelect({
  countryCode,
  value,
  onChange,
  onSelect,
  label = "State / Region",
  description = "Filter active regions within the selected country.",
}: StateSelectProps) {
  const { states, loadStates } = useGeo();
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!countryCode) return;
    void loadStates({
      countryCode,
      q: search || undefined,
    });
  }, [countryCode, search, loadStates]);

  useEffect(() => {
    if (!countryCode && value) {
      onChange("");
    }
  }, [countryCode, onChange, value]);

  useEffect(() => {
    onSelect?.(states.find((state) => state.code === value) ?? null);
  }, [onSelect, states, value]);

  return (
    <SearchableSelect
      label={label}
      description={description}
      placeholder={countryCode ? "Choose a state" : "Select country first"}
      searchPlaceholder="Search states"
      icon={<MapPinned className="h-4 w-4" />}
      value={value}
      onChange={onChange}
      search={search}
      onSearchChange={setSearch}
      options={states.map((state) => ({
        value: state.code,
        label: state.name,
        meta: state.code,
      }))}
      disabled={!countryCode}
      emptyText="No states available for the current selection."
    />
  );
}

type CitySelectProps = {
  countryCode?: string;
  stateCode?: string;
  value: string;
  onChange: (value: string) => void;
  onSelect?: (city: CityRecord | null) => void;
  label?: string;
  description?: string;
  pageSize?: number;
};

export function CitySelect({
  countryCode,
  stateCode,
  value,
  onChange,
  onSelect,
  label = "City",
  description = "Search cities within the selected geography.",
  pageSize = 20,
}: CitySelectProps) {
  const { cities, loadCities } = useGeo();
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!countryCode) return;

    const params: CitiesQueryParams = {
      countryCode,
      stateCode: stateCode || undefined,
      q: search || undefined,
      pageSize,
    };

    void loadCities(params);
  }, [countryCode, stateCode, search, pageSize, loadCities]);

  useEffect(() => {
    if (!countryCode && value) {
      onChange("");
    }
  }, [countryCode, onChange, value]);

  useEffect(() => {
    onSelect?.(cities.find((city) => city.name === value) ?? null);
  }, [cities, onSelect, value]);

  return (
    <SearchableSelect
      label={label}
      description={description}
      placeholder={countryCode ? "Choose a city" : "Select country first"}
      searchPlaceholder="Search cities"
      icon={<MapPinned className="h-4 w-4" />}
      value={value}
      onChange={onChange}
      search={search}
      onSearchChange={setSearch}
      options={cities.map((city) => ({
        value: city.name,
        label: city.name,
        meta: city.stateRegion?.code || city.country?.iso2 || undefined,
      }))}
      disabled={!countryCode}
      emptyText="No cities match the current country or state filters."
    />
  );
}

type CurrencySelectProps = {
  value: string;
  onChange: (value: string) => void;
  onSelect?: (currency: CurrencyRecord | null) => void;
  label?: string;
  description?: string;
};

export function CurrencySelect({
  value,
  onChange,
  onSelect,
  label = "Currency",
  description = "Select an active platform currency.",
}: CurrencySelectProps) {
  const { currencies, loadCurrencies } = useGeo();
  const [search, setSearch] = useState("");

  useEffect(() => {
    void loadCurrencies();
  }, [loadCurrencies]);

  const filteredCurrencies = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return currencies;
    }

    return currencies.filter((currency) => {
      const label = `${currency.code} ${currency.name || ""} ${currency.symbol || ""}`
        .toLowerCase()
        .trim();

      return label.includes(query);
    });
  }, [currencies, search]);

  useEffect(() => {
    onSelect?.(
      filteredCurrencies.find((currency) => currency.code === value) ??
        currencies.find((currency) => currency.code === value) ??
        null,
    );
  }, [currencies, filteredCurrencies, onSelect, value]);

  return (
    <SearchableSelect
      label={label}
      description={description}
      placeholder="Choose a currency"
      searchPlaceholder="Search currencies"
      icon={<Landmark className="h-4 w-4" />}
      value={value}
      onChange={onChange}
      search={search}
      onSearchChange={setSearch}
      options={filteredCurrencies.map((currency) => ({
        value: currency.code,
        label: currency.code,
        meta: currency.name || currency.symbol || undefined,
      }))}
      emptyText="No currencies match the current search."
    />
  );
}
