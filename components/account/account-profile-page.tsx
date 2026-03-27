"use client";

import { useEffect, useState } from "react";
import { Compass, LocateFixed, MapPinned, Wallet } from "lucide-react";
import { AccountDashboardShell } from "@/components/account/account-dashboard-shell";
import {
  CitySelect,
  CountrySelect,
  CurrencySelect,
  StateSelect,
} from "@/components/geo/geo-selects";
import { useAuthStore } from "@/store/use-auth-store";
import { useGeo } from "@/hooks/use-geo";
import { useUsers } from "@/hooks/use-users";

export function AccountProfilePage() {
  const authUser = useAuthStore((state) => state.user);
  const { user, isLoading, updateMe, loadMe } = useUsers();
  const { resolveLocation, resolvedLocation, isLoading: isGeoLoading } = useGeo();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    displayName: "",
    phoneNumber: "",
    countryCode: "",
    timezone: "",
    locale: "",
  });

  const [error, setError] = useState("");
  const [geoError, setGeoError] = useState("");
  const [helperCountryCode, setHelperCountryCode] = useState("");
  const [helperStateCode, setHelperStateCode] = useState("");
  const [helperCity, setHelperCity] = useState("");
  const [helperCurrency, setHelperCurrency] = useState("");
  const [resolver, setResolver] = useState({
    lat: "6.5244",
    lng: "3.3792",
  });
  const currentUser = user ?? null;

  useEffect(() => {
    if (authUser?.id) {
      void loadMe();
    }
  }, [authUser?.id, loadMe]);

  useEffect(() => {
    if (!currentUser) return;

    setForm({
      firstName: currentUser.profile?.firstName || "",
      lastName: currentUser.profile?.lastName || "",
      displayName: currentUser.profile?.displayName || "",
      phoneNumber: currentUser.phoneNumber || "",
      countryCode: currentUser.profile?.countryCode || "",
      timezone: currentUser.profile?.timezone || "",
      locale: currentUser.profile?.locale || "",
    });
  }, [currentUser]);

  useEffect(() => {
    if (!form.countryCode && authUser?.profile?.countryCode) {
      setForm((prev) => ({
        ...prev,
        countryCode: authUser.profile?.countryCode || "",
      }));
    }
  }, [authUser?.profile?.countryCode, form.countryCode]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    try {
      await updateMe({
        firstName: form.firstName || undefined,
        lastName: form.lastName || undefined,
        displayName: form.displayName || undefined,
        phoneNumber: form.phoneNumber || undefined,
        countryCode: form.countryCode || undefined,
        timezone: form.timezone || undefined,
        locale: form.locale || undefined,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update profile",
      );
    }
  }

  async function handleResolveLocation(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setGeoError("");

    const lat = Number(resolver.lat);
    const lng = Number(resolver.lng);

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      setGeoError("Latitude and longitude must be valid numbers.");
      return;
    }

    try {
      const result = await resolveLocation({ lat, lng });

      setHelperCountryCode(result.matchedCountryCode || "");
      setHelperStateCode(result.matchedStateCode || "");
      setHelperCity(result.matchedCity || "");
      setForm((prev) => ({
        ...prev,
        countryCode: result.matchedCountryCode || prev.countryCode,
        timezone: result.timezone || prev.timezone,
      }));
    } catch (err) {
      setGeoError(
        err instanceof Error ? err.message : "Failed to resolve location",
      );
    }
  }

  return (
    <AccountDashboardShell activeSection="account">
      <div className="grid gap-6 xl:grid-cols-[1fr_0.7fr]">
        <div className="rounded-[24px] border border-slate-200/80 bg-white px-5 py-5">
          <h3 className="text-base font-semibold text-slate-950">
            Profile Details
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Update your personal details and preferences.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <input
                value={form.firstName}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    firstName: e.target.value,
                  }))
                }
                placeholder="First name"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3"
              />

              <input
                value={form.lastName}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    lastName: e.target.value,
                  }))
                }
                placeholder="Last name"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3"
              />
            </div>

            <input
              value={form.displayName}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  displayName: e.target.value,
                }))
              }
              placeholder="Display name"
              className="w-full rounded-2xl border border-slate-300 px-4 py-3"
            />

            <input
              value={form.phoneNumber}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  phoneNumber: e.target.value,
                }))
              }
              placeholder="Phone number"
              className="w-full rounded-2xl border border-slate-300 px-4 py-3"
            />

            <div className="grid gap-4 md:grid-cols-3">
              <CountrySelect
                value={form.countryCode}
                onChange={(value) =>
                  setForm((prev) => ({
                    ...prev,
                    countryCode: value,
                  }))
                }
                label="Country"
                description="Use the live geo registry instead of typing raw country codes."
              />
              <input
                value={form.timezone}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    timezone: e.target.value,
                  }))
                }
                placeholder="Timezone"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3"
              />
              <input
                value={form.locale}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    locale: e.target.value,
                  }))
                }
                placeholder="Locale"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3"
              />
            </div>

            {error ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-[#6d28ff] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
            >
              {isLoading ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </div>

        <div className="space-y-6">
          <div className="rounded-[24px] border border-slate-200/80 bg-slate-50 px-5 py-5">
            <h3 className="text-base font-semibold text-slate-950">
              Account Snapshot
            </h3>

            <div className="mt-5 space-y-4 text-sm">
              <div>
                <p className="text-slate-500">Email</p>
                <p className="mt-1 font-medium text-slate-950">
                  {authUser?.email || "-"}
                </p>
              </div>

              <div>
                <p className="text-slate-500">Username</p>
                <p className="mt-1 font-medium text-slate-950">
                  {authUser?.username || "-"}
                </p>
              </div>

              <div>
                <p className="text-slate-500">Status</p>
                <p className="mt-1 font-medium text-slate-950">
                  {authUser?.status || "-"}
                </p>
              </div>

              <div>
                <p className="text-slate-500">Roles</p>
                <p className="mt-1 font-medium text-slate-950">
                  {authUser?.roles?.length ? authUser.roles.join(", ") : "No roles"}
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-[24px] border border-slate-200/80 bg-white">
            <div className="border-b border-slate-100 bg-[linear-gradient(135deg,#ffffff_0%,#f8f5ff_55%,#edf5ff_100%)] px-5 py-5">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#6D28FF] shadow-[0_8px_20px_rgba(15,23,42,0.06)]">
                  <Compass className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-slate-950">
                    Regional Preferences Helper
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Reusable geo controls for cleaner onboarding and future venue,
                    event, and promotions flows.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-5 px-5 py-5">
              <CountrySelect
                value={helperCountryCode}
                onChange={(value) => {
                  setHelperCountryCode(value);
                  setHelperStateCode("");
                  setHelperCity("");
                  setForm((prev) => ({
                    ...prev,
                    countryCode: value || prev.countryCode,
                  }));
                }}
                label="Preferred country"
                description="Use this helper to explore regional defaults and optionally feed your profile country."
              />

              <StateSelect
                countryCode={helperCountryCode}
                value={helperStateCode}
                onChange={(value) => {
                  setHelperStateCode(value);
                  setHelperCity("");
                }}
              />

              <CitySelect
                countryCode={helperCountryCode}
                stateCode={helperStateCode}
                value={helperCity}
                onChange={setHelperCity}
              />

              <CurrencySelect
                value={helperCurrency}
                onChange={setHelperCurrency}
                description="Preview the right currency context for future organizer and checkout flows."
              />

              <form
                onSubmit={handleResolveLocation}
                className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4"
              >
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#6D28FF]">
                    <LocateFixed className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-semibold text-slate-950">
                      Coordinate resolver
                    </h4>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Resolve a real location and apply its country and timezone to this profile draft.
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <input
                    value={resolver.lat}
                    onChange={(e) =>
                      setResolver((prev) => ({ ...prev, lat: e.target.value }))
                    }
                    placeholder="Latitude"
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                  />

                  <input
                    value={resolver.lng}
                    onChange={(e) =>
                      setResolver((prev) => ({ ...prev, lng: e.target.value }))
                    }
                    placeholder="Longitude"
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#6D28FF]"
                  />
                </div>

                {geoError ? (
                  <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {geoError}
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={isGeoLoading}
                  className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-[#6D28FF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5b21d8] disabled:opacity-60"
                >
                  <MapPinned className="h-4 w-4" />
                  {isGeoLoading ? "Resolving..." : "Resolve and Apply"}
                </button>
              </form>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                    Selected city
                  </p>
                  <p className="mt-2 text-sm font-semibold text-slate-950">
                    {helperCity || "Not selected"}
                  </p>
                </div>

                <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4">
                  <div className="flex items-center gap-2">
                    <Wallet className="h-4 w-4 text-[#6D28FF]" />
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Preferred currency
                    </p>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-950">
                    {helperCurrency || "Not selected"}
                  </p>
                </div>
              </div>

              {resolvedLocation ? (
                <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                    Last resolved match
                  </p>
                  <p className="mt-2 text-sm font-semibold text-slate-950">
                    {resolvedLocation.matchedCity}, {resolvedLocation.matchedCountry}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Timezone: {resolvedLocation.timezone || "Unavailable"}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </AccountDashboardShell>
  );
}
