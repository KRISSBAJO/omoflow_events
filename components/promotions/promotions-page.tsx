"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  BadgePercent,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Layers3,
  Percent,
  Plus,
  Sparkles,
  Ticket,
  WalletCards,
  X,
  BriefcaseBusiness,
  FolderKanban,
  LayoutGrid,
  TicketPercent,
  WandSparkles,
} from "lucide-react";

import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { useEvents } from "@/hooks/use-events";
import { usePromotions } from "@/hooks/use-promotions";
import { useTicketing } from "@/hooks/use-ticketing";
import { useWorkspaces } from "@/hooks/use-workspaces";
import { navigationItems } from "@/lib/data";
import { useAuthStore } from "@/store/use-auth-store";
import type { EventRecord } from "@/types/event";
import type {
  CreatePromotionCampaignPayload,
  CreatePromotionCodePayload,
  DiscountType,
  PromotionCampaignRecord,
  PromotionCodeRecord,
  PromotionCodeStatus,
  UpdatePromotionCampaignPayload,
  UpdatePromotionCodePayload,
} from "@/types/promotion";
import type { TicketTypeRecord } from "@/types/ticketing";

type CampaignComposerState = {
  name: string;
  slug: string;
  description: string;
  discountType: DiscountType;
  discountValue: string;
  currency: string;
  startsAt: string;
  endsAt: string;
  minOrderAmount: string;
  usageLimit: string;
  perUserLimit: string;
  stackable: boolean;
  firstTimeBuyersOnly: boolean;
  isPublic: boolean;
  isAutoApply: boolean;
  eventIds: string[];
  ticketTypeIds: string[];
};

type CodeComposerState = {
  id?: string;
  code: string;
  status: PromotionCodeStatus;
  usageLimit: string;
  perUserLimit: string;
  startsAt: string;
  endsAt: string;
};

type ModalShellProps = {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  size?: "default" | "wide";
};

const DEFAULT_CAMPAIGN_FORM: CampaignComposerState = {
  name: "",
  slug: "",
  description: "",
  discountType: "PERCENTAGE",
  discountValue: "",
  currency: "USD",
  startsAt: "",
  endsAt: "",
  minOrderAmount: "",
  usageLimit: "",
  perUserLimit: "",
  stackable: false,
  firstTimeBuyersOnly: false,
  isPublic: true,
  isAutoApply: false,
  eventIds: [],
  ticketTypeIds: [],
};

const DEFAULT_CODE_FORM: CodeComposerState = {
  code: "",
  status: "ACTIVE",
  usageLimit: "",
  perUserLimit: "",
  startsAt: "",
  endsAt: "",
};

type CampaignBooleanKey =
  | "stackable"
  | "firstTimeBuyersOnly"
  | "isPublic"
  | "isAutoApply";

const CAMPAIGN_BOOLEAN_FIELDS: Array<{
  key: CampaignBooleanKey;
  label: string;
}> = [
  { key: "stackable", label: "Stackable" },
  { key: "firstTimeBuyersOnly", label: "First-time only" },
  { key: "isPublic", label: "Public" },
  { key: "isAutoApply", label: "Auto apply" },
];

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function parseOptionalNumber(value: string) {
  if (!value.trim()) return undefined;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

function toDateTimeInput(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 16);
}

function toIsoDateTime(value: string) {
  return value ? new Date(value).toISOString() : undefined;
}

function formatMoney(value: string | number | undefined, currency = "USD") {
  const amount = Number(value ?? 0);

  if (Number.isNaN(amount)) {
    return `${currency} ${value ?? 0}`;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

function discountLabel(campaign: PromotionCampaignRecord) {
  if (campaign.discountType === "PERCENTAGE") {
    return `${campaign.discountValue}% off`;
  }

  return `${campaign.currency || "USD"} ${campaign.discountValue} off`;
}

function statusTone(status?: string) {
  switch (status) {
    case "ACTIVE":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "INACTIVE":
    case "DRAFT":
      return "border-amber-200 bg-amber-50 text-amber-700";
    case "EXPIRED":
      return "border-rose-200 bg-rose-50 text-rose-700";
    default:
      return "border-slate-200 bg-slate-50 text-slate-700";
  }
}

function Surface({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cx(
        "rounded-[30px] border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.05)]",
        className,
      )}
    >
      {children}
    </section>
  );
}

function SectionHeader({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex items-start gap-3">
        {icon ? (
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            {icon}
          </div>
        ) : null}
        <div>
          <h2 className="text-lg font-semibold tracking-[-0.03em] text-slate-950">
            {title}
          </h2>
          {description ? (
            <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
          ) : null}
        </div>
      </div>
      {action}
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-2 block text-sm font-medium text-slate-700">
      {children}
    </label>
  );
}

function FieldInput(
  props: React.InputHTMLAttributes<HTMLInputElement>,
) {
  return (
    <input
      {...props}
      className={cx(
        "w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition",
        "focus:border-brand-500 focus:ring-4 focus:ring-brand-100/60",
        props.className,
      )}
    />
  );
}

function FieldTextarea(
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement>,
) {
  return (
    <textarea
      {...props}
      className={cx(
        "w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition",
        "focus:border-brand-500 focus:ring-4 focus:ring-brand-100/60",
        props.className,
      )}
    />
  );
}

function FieldSelect(
  props: React.SelectHTMLAttributes<HTMLSelectElement>,
) {
  return (
    <select
      {...props}
      className={cx(
        "w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition",
        "focus:border-brand-500 focus:ring-4 focus:ring-brand-100/60",
        props.className,
      )}
    />
  );
}

function ModalShell({
  open,
  title,
  subtitle,
  onClose,
  children,
  size = "default",
}: ModalShellProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 px-4 py-6 backdrop-blur-md">
      <div
        className={cx(
          "w-full overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_35px_120px_rgba(15,23,42,0.20)]",
          size === "wide" ? "max-w-6xl" : "max-w-2xl",
        )}
      >
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <h3 className="text-xl font-semibold tracking-[-0.03em] text-slate-950">
              {title}
            </h3>
            {subtitle ? (
              <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-6">{children}</div>
      </div>
    </div>
  );
}

export function PromotionsPage() {
  const { user, isAuthenticated, isHydrated } = useAuthStore();
  const { workspaces, error: workspaceError, loadMine } = useWorkspaces();
  const {
    campaigns,
    campaign,
    codes,
    lastValidation,
    isLoading: isPromotionsLoading,
    error: promotionsError,
    loadCampaigns,
    loadCampaign,
    updateCampaign,
    createCampaign,
    activateCampaign,
    deactivateCampaign,
    loadCodes,
    createCode,
    updateCode,
    quotePromotion,
  } = usePromotions();
  const { events, loadMyEvents, error: eventsError } = useEvents();
  const { loadTicketTypes } = useTicketing();

  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState("");
  const [selectedCampaignId, setSelectedCampaignId] = useState("");
  const [catalog, setCatalog] = useState<Record<string, TicketTypeRecord[]>>({});
  const [catalogError, setCatalogError] = useState("");
  const [message, setMessage] = useState("");
  const [isCreateCampaignOpen, setIsCreateCampaignOpen] = useState(false);
  const [isEditCampaignOpen, setIsEditCampaignOpen] = useState(false);
  const [isCodeModalOpen, setIsCodeModalOpen] = useState(false);
  const [campaignForm, setCampaignForm] = useState<CampaignComposerState>(
    DEFAULT_CAMPAIGN_FORM,
  );
  const [codeForm, setCodeForm] = useState<CodeComposerState>(DEFAULT_CODE_FORM);
  const [previewEventId, setPreviewEventId] = useState("");
  const [previewCode, setPreviewCode] = useState("");
  const [previewQuantities, setPreviewQuantities] = useState<Record<string, string>>(
    {},
  );

  const permissions = useMemo(
    () => (Array.isArray(user?.permissions) ? user.permissions : []),
    [user?.permissions],
  );
  const roles = useMemo(
    () => (Array.isArray(user?.roles) ? user.roles : []),
    [user?.roles],
  );

  const canRead = useMemo(
    () =>
      permissions.includes("promotions.read") ||
      permissions.includes("promotions.manage") ||
      permissions.includes("platform.admin") ||
      permissions.includes("*") ||
      roles.includes("SUPER_ADMIN") ||
      roles.includes("ADMIN"),
    [permissions, roles],
  );

  const canManage = useMemo(
    () =>
      permissions.includes("promotions.manage") ||
      permissions.includes("platform.admin") ||
      permissions.includes("*") ||
      roles.includes("SUPER_ADMIN") ||
      roles.includes("ADMIN"),
    [permissions, roles],
  );

  useEffect(() => {
    if (!isHydrated || !isAuthenticated) return;
    void loadMine().catch(() => undefined);
  }, [isHydrated, isAuthenticated, loadMine]);

  useEffect(() => {
    if (!selectedWorkspaceId && workspaces.length) {
      setSelectedWorkspaceId(workspaces[0].id);
    }
  }, [workspaces, selectedWorkspaceId]);

  useEffect(() => {
    if (!selectedWorkspaceId || !canRead) return;
    void loadCampaigns(selectedWorkspaceId).catch(() => undefined);
    void loadMyEvents({ pageSize: 100 }).catch(() => undefined);
  }, [selectedWorkspaceId, canRead, loadCampaigns, loadMyEvents]);

  useEffect(() => {
    if (!selectedCampaignId) return;
    if (canRead) {
      void loadCampaign(selectedCampaignId).catch(() => undefined);
      void loadCodes(selectedCampaignId).catch(() => undefined);
    }
  }, [selectedCampaignId, canRead, loadCampaign, loadCodes]);

  const selectedWorkspace = useMemo(
    () => workspaces.find((workspace) => workspace.id === selectedWorkspaceId) ?? null,
    [workspaces, selectedWorkspaceId],
  );

  const scopedEvents = useMemo(() => {
    if (!selectedWorkspace) return [];
    return events.filter(
      (event) =>
        event.workspaceId === selectedWorkspace.id ||
        (!!selectedWorkspace.ownerUserId &&
          event.organizerId === selectedWorkspace.ownerUserId),
    );
  }, [events, selectedWorkspace]);

  useEffect(() => {
    if (!scopedEvents.length || !canRead) {
      setCatalog({});
      return;
    }

    setCatalogError("");

    void Promise.all(
      scopedEvents.map(async (event) => {
        try {
          const ticketTypes = await loadTicketTypes(event.id);
          return [event.id, ticketTypes] as const;
        } catch (err) {
          setCatalogError(
            err instanceof Error
              ? err.message
              : "Some ticket catalogs could not be loaded.",
          );
          return [event.id, []] as const;
        }
      }),
    ).then((results) => {
      const nextCatalog: Record<string, TicketTypeRecord[]> = {};
      results.forEach(([eventId, ticketTypes]) => {
        nextCatalog[eventId] = [...ticketTypes];
      });
      setCatalog(nextCatalog);
    });
  }, [scopedEvents, canRead, loadTicketTypes]);

  useEffect(() => {
    if (!campaigns.length) {
      setSelectedCampaignId("");
      return;
    }

    if (!campaigns.some((item) => item.id === selectedCampaignId)) {
      setSelectedCampaignId(campaigns[0].id);
    }
  }, [campaigns, selectedCampaignId]);

  useEffect(() => {
    if (!scopedEvents.length) {
      setPreviewEventId("");
      return;
    }

    if (!scopedEvents.some((event) => event.id === previewEventId)) {
      setPreviewEventId(scopedEvents[0].id);
    }
  }, [previewEventId, scopedEvents]);

  const selectedCampaign = useMemo(() => {
    if (!selectedCampaignId) return null;
    if (campaign?.id === selectedCampaignId) return campaign;
    return campaigns.find((item) => item.id === selectedCampaignId) ?? null;
  }, [campaign, campaigns, selectedCampaignId]);

  const visibleCodes = useMemo(() => {
    if (selectedCampaign?.id === selectedCampaignId && codes.length) {
      return codes;
    }
    return selectedCampaign?.codes ?? [];
  }, [codes, selectedCampaign, selectedCampaignId]);

  const scopedTicketOptions = useMemo(() => {
    if (!campaignForm.eventIds.length) {
      return Object.values(catalog).flat();
    }

    return campaignForm.eventIds.flatMap((eventId) => catalog[eventId] ?? []);
  }, [campaignForm.eventIds, catalog]);

  const previewTicketOptions = useMemo(
    () => (previewEventId ? catalog[previewEventId] ?? [] : []),
    [catalog, previewEventId],
  );

  const metrics = useMemo(() => {
    const activeCampaigns = campaigns.filter((item) => item.status === "ACTIVE").length;
    const totalCodes = campaigns.reduce(
      (sum, item) => sum + (item.codes?.length ?? 0),
      0,
    );
    const scopedEventCount = campaigns.reduce(
      (sum, item) => sum + (item.eventScopes?.length ?? 0),
      0,
    );

    return {
      campaigns: campaigns.length,
      activeCampaigns,
      totalCodes,
      scopedEventCount,
    };
  }, [campaigns]);

  function resetCampaignForm() {
    setCampaignForm(DEFAULT_CAMPAIGN_FORM);
  }

  function resetCodeForm() {
    setCodeForm(DEFAULT_CODE_FORM);
  }

  function openCreateCampaign() {
    resetCampaignForm();
    setIsCreateCampaignOpen(true);
  }

  function openEditCampaign() {
    if (!selectedCampaign) return;

    setCampaignForm({
      name: selectedCampaign.name,
      slug: selectedCampaign.slug,
      description: selectedCampaign.description ?? "",
      discountType: selectedCampaign.discountType,
      discountValue: String(selectedCampaign.discountValue),
      currency: selectedCampaign.currency ?? "USD",
      startsAt: toDateTimeInput(selectedCampaign.startsAt),
      endsAt: toDateTimeInput(selectedCampaign.endsAt),
      minOrderAmount:
        selectedCampaign.minOrderAmount != null
          ? String(selectedCampaign.minOrderAmount)
          : "",
      usageLimit:
        selectedCampaign.usageLimit != null ? String(selectedCampaign.usageLimit) : "",
      perUserLimit:
        selectedCampaign.perUserLimit != null
          ? String(selectedCampaign.perUserLimit)
          : "",
      stackable: selectedCampaign.stackable ?? false,
      firstTimeBuyersOnly: selectedCampaign.firstTimeBuyersOnly ?? false,
      isPublic: selectedCampaign.isPublic ?? false,
      isAutoApply: selectedCampaign.isAutoApply ?? false,
      eventIds: selectedCampaign.eventScopes?.map((item) => item.eventId) ?? [],
      ticketTypeIds:
        selectedCampaign.ticketScopes?.map((item) => item.ticketTypeId) ?? [],
    });
    setIsEditCampaignOpen(true);
  }

  function openCreateCode() {
    resetCodeForm();
    setIsCodeModalOpen(true);
  }

  function openEditCode(code: PromotionCodeRecord) {
    setCodeForm({
      id: code.id,
      code: code.code,
      status: code.status ?? "ACTIVE",
      usageLimit: code.usageLimit != null ? String(code.usageLimit) : "",
      perUserLimit: code.perUserLimit != null ? String(code.perUserLimit) : "",
      startsAt: toDateTimeInput(code.startsAt),
      endsAt: toDateTimeInput(code.endsAt),
    });
    setIsCodeModalOpen(true);
  }

  async function handleCreateCampaign(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedWorkspaceId) {
      setMessage("Choose a workspace before creating a campaign.");
      return;
    }

    if (!campaignForm.name.trim()) {
      setMessage("Campaign name is required.");
      return;
    }

    if (!campaignForm.discountValue.trim() || Number(campaignForm.discountValue) <= 0) {
      setMessage("Discount value must be greater than zero.");
      return;
    }

    setMessage("");

    const payload: CreatePromotionCampaignPayload = {
      workspaceId: selectedWorkspaceId,
      name: campaignForm.name,
      slug: campaignForm.slug || undefined,
      description: campaignForm.description || undefined,
      discountType: campaignForm.discountType,
      discountValue: Number(campaignForm.discountValue || 0),
      currency:
        campaignForm.discountType === "FIXED_AMOUNT"
          ? campaignForm.currency || undefined
          : undefined,
      startsAt: toIsoDateTime(campaignForm.startsAt),
      endsAt: toIsoDateTime(campaignForm.endsAt),
      minOrderAmount: parseOptionalNumber(campaignForm.minOrderAmount),
      usageLimit: parseOptionalNumber(campaignForm.usageLimit),
      perUserLimit: parseOptionalNumber(campaignForm.perUserLimit),
      stackable: campaignForm.stackable,
      firstTimeBuyersOnly: campaignForm.firstTimeBuyersOnly,
      isPublic: campaignForm.isPublic,
      isAutoApply: campaignForm.isAutoApply,
      eventIds: campaignForm.eventIds.length ? campaignForm.eventIds : undefined,
      ticketTypeIds: campaignForm.ticketTypeIds.length
        ? campaignForm.ticketTypeIds
        : undefined,
    };

    try {
      const created = await createCampaign(payload);
      setSelectedCampaignId(created.id);
      setIsCreateCampaignOpen(false);
      resetCampaignForm();
      await loadCampaigns(selectedWorkspaceId);
      setMessage("Promotion campaign created.");
    } catch {
      //
    }
  }

  async function handleUpdateCampaign(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedCampaign) return;

    if (!campaignForm.name.trim()) {
      setMessage("Campaign name is required.");
      return;
    }

    if (!campaignForm.discountValue.trim() || Number(campaignForm.discountValue) <= 0) {
      setMessage("Discount value must be greater than zero.");
      return;
    }

    setMessage("");

    const payload: UpdatePromotionCampaignPayload = {
      name: campaignForm.name || undefined,
      slug: campaignForm.slug || undefined,
      description: campaignForm.description || null,
      discountValue: Number(campaignForm.discountValue || 0),
      currency:
        selectedCampaign.discountType === "FIXED_AMOUNT"
          ? campaignForm.currency || null
          : null,
      startsAt: campaignForm.startsAt ? toIsoDateTime(campaignForm.startsAt) ?? null : null,
      endsAt: campaignForm.endsAt ? toIsoDateTime(campaignForm.endsAt) ?? null : null,
      minOrderAmount:
        campaignForm.minOrderAmount.trim() !== ""
          ? Number(campaignForm.minOrderAmount)
          : null,
      usageLimit:
        campaignForm.usageLimit.trim() !== ""
          ? Number(campaignForm.usageLimit)
          : null,
      perUserLimit:
        campaignForm.perUserLimit.trim() !== ""
          ? Number(campaignForm.perUserLimit)
          : null,
      stackable: campaignForm.stackable,
      firstTimeBuyersOnly: campaignForm.firstTimeBuyersOnly,
      isPublic: campaignForm.isPublic,
      isAutoApply: campaignForm.isAutoApply,
    };

    try {
      await updateCampaign(selectedCampaign.id, payload);
      setIsEditCampaignOpen(false);
      await loadCampaigns(selectedWorkspaceId);
      await loadCampaign(selectedCampaign.id);
      setMessage("Promotion campaign updated.");
    } catch {
      //
    }
  }

  async function handleToggleCampaignStatus() {
    if (!selectedCampaign) return;

    setMessage("");

    try {
      if (selectedCampaign.status === "ACTIVE") {
        await deactivateCampaign(selectedCampaign.id);
      } else {
        await activateCampaign(selectedCampaign.id);
      }
      await loadCampaigns(selectedWorkspaceId);
      await loadCampaign(selectedCampaign.id);
      setMessage(
        selectedCampaign.status === "ACTIVE"
          ? "Campaign deactivated."
          : "Campaign activated.",
      );
    } catch {
      //
    }
  }

  async function handleSaveCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedCampaignId) {
      setMessage("Select a campaign before managing codes.");
      return;
    }

    setMessage("");

    try {
      if (codeForm.id) {
        const payload: UpdatePromotionCodePayload = {
          status: codeForm.status,
          usageLimit:
            codeForm.usageLimit.trim() !== "" ? Number(codeForm.usageLimit) : null,
          perUserLimit:
            codeForm.perUserLimit.trim() !== ""
              ? Number(codeForm.perUserLimit)
              : null,
          startsAt: codeForm.startsAt ? toIsoDateTime(codeForm.startsAt) ?? null : null,
          endsAt: codeForm.endsAt ? toIsoDateTime(codeForm.endsAt) ?? null : null,
        };
        await updateCode(codeForm.id, payload);
        setMessage("Promotion code updated.");
      } else {
        if (!codeForm.code.trim()) {
          setMessage("Promotion code is required.");
          return;
        }

        const payload: CreatePromotionCodePayload = {
          code: codeForm.code,
          usageLimit: parseOptionalNumber(codeForm.usageLimit),
          perUserLimit: parseOptionalNumber(codeForm.perUserLimit),
          startsAt: toIsoDateTime(codeForm.startsAt),
          endsAt: toIsoDateTime(codeForm.endsAt),
        };
        await createCode(selectedCampaignId, payload);
        setMessage("Promotion code created.");
      }

      setIsCodeModalOpen(false);
      resetCodeForm();
      await loadCodes(selectedCampaignId);
      await loadCampaign(selectedCampaignId);
    } catch {
      //
    }
  }

  async function handlePreviewQuote() {
    if (!selectedWorkspaceId || !previewEventId) {
      setMessage("Choose a workspace and event to preview a promotion quote.");
      return;
    }

    const items = previewTicketOptions
      .map((ticketType) => ({
        ticketTypeId: ticketType.id,
        quantity: Number(previewQuantities[ticketType.id] ?? 0),
      }))
      .filter((item) => item.quantity > 0);

    if (!items.length) {
      setMessage("Add at least one ticket quantity to preview promotion pricing.");
      return;
    }

    setMessage("");

    try {
      await quotePromotion({
        workspaceId: selectedWorkspaceId,
        eventId: previewEventId,
        code: previewCode.trim() || undefined,
        items,
      });
      setMessage("Promotion quote refreshed.");
    } catch {
      //
    }
  }

  if (!isHydrated || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-white text-slate-950 antialiased">
        <Header navigation={navigationItems} />
        <main className="mx-auto max-w-5xl px-4 py-20 sm:px-6 md:px-8">
          <Surface>
            <div className="px-8 py-10 text-center">
              <p className="text-3xl font-semibold tracking-[-0.04em] text-slate-950">
                Sign in to manage promotions
              </p>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-500">
                Campaign management, scoped promo codes, and quote previews live behind your authenticated organizer access.
              </p>
              <Link
                href="/login?next=%2Fpromotions"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Continue to login
              </Link>
            </div>
          </Surface>
        </main>
        <Footer />
      </div>
    );
  }

  if (!canRead) {
    return (
      <div className="min-h-screen bg-white text-slate-950 antialiased">
        <Header navigation={navigationItems} />
        <main className="mx-auto max-w-5xl px-4 py-20 sm:px-6 md:px-8">
          <Surface>
            <div className="px-8 py-10 text-center">
              <p className="text-3xl font-semibold tracking-[-0.04em] text-slate-950">
                Promotions access is restricted
              </p>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-500">
                Your account does not currently include promotion read access for this workspace-aware console.
              </p>
            </div>
          </Surface>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-950 antialiased">
      <Header navigation={navigationItems} />

      <main className="bg-[linear-gradient(180deg,#f8fbff_0%,#ffffff_26%,#f7f4ff_100%)]">
        <section className="border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:px-8">
            <div className="grid gap-8 xl:grid-cols-[1.15fr_0.85fr]">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700">
                  <WandSparkles className="h-3.5 w-3.5" />
                  Promotions Command
                </div>

                <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-slate-950 md:text-5xl">
                  Run cleaner campaigns, smarter codes, and real-time quote previews.
                </h1>

                <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">
                  Create workspace-aware discount campaigns, narrow them to the right events and ticket types, and test commercial outcomes before they ever hit checkout.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <MetricCard
                  label="Campaigns"
                  value={String(metrics.campaigns)}
                  icon={<FolderKanban className="h-4.5 w-4.5" />}
                />
                <MetricCard
                  label="Active"
                  value={String(metrics.activeCampaigns)}
                  icon={<CheckCircle2 className="h-4.5 w-4.5" />}
                />
                <MetricCard
                  label="Codes"
                  value={String(metrics.totalCodes)}
                  icon={<TicketPercent className="h-4.5 w-4.5" />}
                />
                <MetricCard
                  label="Event scopes"
                  value={String(metrics.scopedEventCount)}
                  icon={<LayoutGrid className="h-4.5 w-4.5" />}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:px-8">
          {workspaceError || promotionsError || eventsError || catalogError || message ? (
            <div className="mb-6 rounded-[22px] border border-slate-200 bg-white px-5 py-4 text-sm text-slate-700 shadow-[0_14px_36px_rgba(15,23,42,0.04)]">
              {message || workspaceError || promotionsError || eventsError || catalogError}
            </div>
          ) : null}

          <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
            <div className="space-y-6">
              <Surface>
                <SectionHeader
                  icon={<BriefcaseBusiness className="h-5 w-5" />}
                  title="Workspace Scope"
                  description="Promotions are managed at workspace level and can optionally narrow to events and ticket inventory."
                  action={
                    canManage ? (
                      <button
                        type="button"
                        onClick={openCreateCampaign}
                        className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-brand-sm transition hover:bg-brand-600"
                      >
                        <Plus className="h-4 w-4" />
                        New campaign
                      </button>
                    ) : null
                  }
                />

                <div className="space-y-3 px-6 py-6">
                  {workspaces.length ? (
                    workspaces.map((workspace) => (
                      <button
                        key={workspace.id}
                        type="button"
                        onClick={() => {
                          setSelectedWorkspaceId(workspace.id);
                          setSelectedCampaignId("");
                          setPreviewEventId("");
                          setPreviewCode("");
                          setPreviewQuantities({});
                        }}
                        className={cx(
                          "w-full rounded-[24px] border px-5 py-5 text-left transition",
                          selectedWorkspaceId === workspace.id
                            ? "border-brand-200 bg-brand-50/60 shadow-brand-sm"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50",
                        )}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-base font-semibold text-slate-950">
                              {workspace.name}
                            </p>
                            <p className="mt-2 text-sm leading-6 text-slate-500">
                              {workspace.description || "No workspace description yet."}
                            </p>
                            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                              /{workspace.slug}
                            </p>
                          </div>

                          <ChevronRight className="mt-1 h-4 w-4 text-slate-400" />
                        </div>
                      </button>
                    ))
                  ) : (
                    <EmptyState
                      title="No workspace found"
                      text="Create or join a workspace first so campaigns can be managed with the right ownership."
                    />
                  )}
                </div>
              </Surface>

              <Surface>
                <SectionHeader
                  icon={<BadgePercent className="h-5 w-5" />}
                  title="Campaign Directory"
                  description="Choose a campaign to inspect its scope, status, codes, and quote readiness."
                />

                <div className="space-y-3 px-6 py-6">
                  {campaigns.length ? (
                    campaigns.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedCampaignId(item.id)}
                        className={cx(
                          "w-full rounded-[24px] border px-5 py-5 text-left transition",
                          selectedCampaignId === item.id
                            ? "border-brand-200 bg-brand-50/60"
                            : "border-slate-200 bg-slate-50 hover:bg-white",
                        )}
                      >
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                          <div>
                            <p className="text-base font-semibold text-slate-950">
                              {item.name}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                              {discountLabel(item)}
                            </p>
                          </div>

                          <span
                            className={cx(
                              "rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]",
                              statusTone(item.status),
                            )}
                          >
                            {(item.status || "DRAFT").replaceAll("_", " ")}
                          </span>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <DirectoryPill label={`${item.codes?.length ?? 0} codes`} />
                          <DirectoryPill label={`${item.eventScopes?.length ?? 0} events`} />
                          <DirectoryPill
                            label={`${item.ticketScopes?.length ?? 0} ticket scopes`}
                          />
                        </div>
                      </button>
                    ))
                  ) : (
                    <EmptyState
                      title="No campaigns yet"
                      text="Create the first promotion campaign for this workspace to start controlling discounts and conversion strategy."
                    />
                  )}
                </div>
              </Surface>
            </div>

            <div className="space-y-6">
              <Surface>
                <SectionHeader
                  icon={<Layers3 className="h-5 w-5" />}
                  title="Campaign Detail"
                  description="Inspect campaign settings, scope, and operational status."
                  action={
                    selectedCampaign && canManage ? (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={openEditCampaign}
                          className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:text-brand-600"
                        >
                          Edit campaign
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleCampaignStatus()}
                          className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:text-brand-600"
                        >
                          {selectedCampaign.status === "ACTIVE" ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={openCreateCode}
                          className="rounded-full bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-brand-sm transition hover:bg-brand-600"
                        >
                          New code
                        </button>
                      </div>
                    ) : null
                  }
                />

                <div className="px-6 py-6">
                  {selectedCampaign ? (
                    <div className="space-y-5">
                      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        <InfoCard
                          label="Discount"
                          value={discountLabel(selectedCampaign)}
                          icon={<Percent className="h-4 w-4" />}
                        />
                        <InfoCard
                          label="Status"
                          value={(selectedCampaign.status || "DRAFT").replaceAll("_", " ")}
                          icon={<CheckCircle2 className="h-4 w-4" />}
                        />
                        <InfoCard
                          label="Starts"
                          value={
                            selectedCampaign.startsAt
                              ? new Date(selectedCampaign.startsAt).toLocaleString()
                              : "No start"
                          }
                          icon={<CalendarClock className="h-4 w-4" />}
                        />
                        <InfoCard
                          label="Codes"
                          value={String(visibleCodes.length)}
                          icon={<WalletCards className="h-4 w-4" />}
                        />
                      </div>

                      <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-5 py-5">
                        <p className="text-sm font-semibold text-slate-950">Campaign summary</p>
                        <p className="mt-2 text-sm leading-7 text-slate-600">
                          {selectedCampaign.description || "No campaign description provided."}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {selectedCampaign.stackable ? <FlagBadge label="Stackable" /> : null}
                          {selectedCampaign.firstTimeBuyersOnly ? (
                            <FlagBadge label="First-time buyers" />
                          ) : null}
                          {selectedCampaign.isPublic ? <FlagBadge label="Public" /> : null}
                          {selectedCampaign.isAutoApply ? <FlagBadge label="Auto apply" /> : null}
                        </div>
                      </div>

                      <div className="grid gap-5 xl:grid-cols-2">
                        <ScopePanel
                          title="Event scope"
                          emptyTitle="No event scope"
                          emptyText="This campaign is currently workspace-wide unless checkout chooses a narrower rule."
                        >
                          {selectedCampaign.eventScopes?.length ? (
                            <div className="space-y-3">
                              {selectedCampaign.eventScopes.map((scope) => (
                                <ScopeItem
                                  key={scope.eventId}
                                  title={scope.event?.title || scope.eventId}
                                  subtitle={scope.event?.slug || "Scoped event"}
                                />
                              ))}
                            </div>
                          ) : null}
                        </ScopePanel>

                        <ScopePanel
                          title="Ticket scope"
                          emptyTitle="No ticket scope"
                          emptyText="This campaign applies across eligible ticket types unless narrowed further."
                        >
                          {selectedCampaign.ticketScopes?.length ? (
                            <div className="space-y-3">
                              {selectedCampaign.ticketScopes.map((scope) => (
                                <ScopeItem
                                  key={scope.ticketTypeId}
                                  title={scope.ticketType?.name || scope.ticketTypeId}
                                  subtitle={scope.ticketType?.code || "Scoped ticket type"}
                                />
                              ))}
                            </div>
                          ) : null}
                        </ScopePanel>
                      </div>

                      <div className="rounded-[24px] border border-slate-200 bg-white">
                        <div className="border-b border-slate-100 px-5 py-4">
                          <p className="text-sm font-semibold text-slate-950">Promotion codes</p>
                        </div>

                        <div className="px-5 py-5">
                          {visibleCodes.length ? (
                            <div className="space-y-3">
                              {visibleCodes.map((code) => (
                                <div
                                  key={code.id}
                                  className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4"
                                >
                                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                                    <div>
                                      <p className="text-sm font-semibold text-slate-950">
                                        {code.code}
                                      </p>
                                      <p className="mt-1 text-sm text-slate-500">
                                        Starts{" "}
                                        {code.startsAt
                                          ? new Date(code.startsAt).toLocaleString()
                                          : "immediately"}
                                      </p>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                      <span
                                        className={cx(
                                          "rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]",
                                          statusTone(code.status),
                                        )}
                                      >
                                        {(code.status || "ACTIVE").replaceAll("_", " ")}
                                      </span>

                                      {canManage ? (
                                        <button
                                          type="button"
                                          onClick={() => openEditCode(code)}
                                          className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand-200 hover:text-brand-600"
                                        >
                                          Edit
                                        </button>
                                      ) : null}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <EmptyState
                              title="No codes yet"
                              text="Campaign-level codes will appear here once created."
                              compact
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <EmptyState
                      title="Select a campaign"
                      text="Choose a campaign from the left to inspect its scope, codes, and quote readiness."
                    />
                  )}
                </div>
              </Surface>

              <Surface>
                <SectionHeader
                  icon={<Sparkles className="h-5 w-5" />}
                  title="Quote Lab"
                  description="Preview the commercial effect of a promo code before it reaches checkout."
                />

                <div className="space-y-4 px-6 py-6">
                  <FieldSelect
                    value={previewEventId}
                    onChange={(event) => {
                      setPreviewEventId(event.target.value);
                      setPreviewQuantities({});
                    }}
                  >
                    <option value="">Select event</option>
                    {scopedEvents.map((event) => (
                      <option key={event.id} value={event.id}>
                        {event.title}
                      </option>
                    ))}
                  </FieldSelect>

                  <FieldInput
                    value={previewCode}
                    onChange={(event) => setPreviewCode(event.target.value.toUpperCase())}
                    placeholder="Optional promo code"
                  />

                  <div className="grid gap-3 md:grid-cols-2">
                    {previewTicketOptions.map((ticketType) => (
                      <div
                        key={ticketType.id}
                        className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4"
                      >
                        <p className="text-sm font-semibold text-slate-950">
                          {ticketType.name}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {formatMoney(ticketType.basePrice, ticketType.currency)}
                        </p>

                        <FieldInput
                          type="number"
                          min="0"
                          value={previewQuantities[ticketType.id] ?? ""}
                          onChange={(event) =>
                            setPreviewQuantities((prev) => ({
                              ...prev,
                              [ticketType.id]: event.target.value,
                            }))
                          }
                          placeholder="Qty"
                          className="mt-3"
                        />
                      </div>
                    ))}
                  </div>

                  {!previewTicketOptions.length ? (
                    <EmptyState
                      title="No ticket catalog available"
                      text="Choose an event with ticket types to preview how promotions will affect checkout totals."
                      compact
                    />
                  ) : null}

                  <button
                    type="button"
                    onClick={() => void handlePreviewQuote()}
                    disabled={!previewTicketOptions.length}
                    className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-3 text-sm font-semibold text-white shadow-brand-sm transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Sparkles className="h-4 w-4" />
                    Preview quote
                  </button>

                  {lastValidation ? (
                    <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-5 py-5">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-slate-950">
                          {lastValidation.valid ? "Promotion applies" : "No promotion applied"}
                        </p>

                        <span
                          className={cx(
                            "rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]",
                            lastValidation.valid
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700",
                          )}
                        >
                          {lastValidation.valid ? "Valid" : "Unavailable"}
                        </span>
                      </div>

                      {lastValidation.reason ? (
                        <p className="mt-2 text-sm text-slate-500">
                          {lastValidation.reason}
                        </p>
                      ) : null}

                      <div className="mt-4 space-y-2 text-sm text-slate-600">
                        <div className="flex items-center justify-between">
                          <span>Subtotal</span>
                          <span>
                            {formatMoney(lastValidation.subtotal, lastValidation.currency)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>Discount</span>
                          <span>
                            -
                            {formatMoney(
                              lastValidation.discountAmount,
                              lastValidation.currency,
                            )}
                          </span>
                        </div>
                        <div className="flex items-center justify-between font-semibold text-slate-950">
                          <span>Total</span>
                          <span>{formatMoney(lastValidation.total, lastValidation.currency)}</span>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              </Surface>
            </div>
          </div>
        </section>
      </main>

      <ModalShell
        open={isCreateCampaignOpen}
        title="Create Campaign"
        subtitle="Define discount logic, operational windows, and scope."
        onClose={() => setIsCreateCampaignOpen(false)}
        size="wide"
      >
        <CampaignForm
          form={campaignForm}
          setForm={setCampaignForm}
          events={scopedEvents}
          ticketTypes={scopedTicketOptions}
          onSubmit={handleCreateCampaign}
          submitLabel="Create campaign"
          canEditScope
          canEditDiscountType
          isLoading={isPromotionsLoading}
        />
      </ModalShell>

      <ModalShell
        open={isEditCampaignOpen}
        title="Edit Campaign"
        subtitle="Update campaign settings. Event and ticket scopes are currently creation-time only."
        onClose={() => setIsEditCampaignOpen(false)}
        size="wide"
      >
        <CampaignForm
          form={campaignForm}
          setForm={setCampaignForm}
          events={scopedEvents}
          ticketTypes={scopedTicketOptions}
          onSubmit={handleUpdateCampaign}
          submitLabel="Save campaign"
          canEditScope={false}
          canEditDiscountType={false}
          isLoading={isPromotionsLoading}
        />
      </ModalShell>

      <ModalShell
        open={isCodeModalOpen}
        title={codeForm.id ? "Edit Promotion Code" : "Create Promotion Code"}
        subtitle="Control code-level limits and validity windows."
        onClose={() => setIsCodeModalOpen(false)}
      >
        <CodeForm
          form={codeForm}
          setForm={setCodeForm}
          onSubmit={handleSaveCode}
          submitLabel={codeForm.id ? "Save code" : "Create code"}
          isLoading={isPromotionsLoading}
        />
      </ModalShell>

      <Footer />
    </div>
  );
}

function MetricCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-[26px] border border-slate-200 bg-white px-5 py-5 shadow-[0_14px_40px_rgba(15,23,42,0.05)]">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
          {label}
        </p>
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          {icon}
        </div>
      </div>

      <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
        {value}
      </p>
    </div>
  );
}

function InfoCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4">
      <div className="flex items-center gap-2 text-slate-500">
        {icon}
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">
          {label}
        </span>
      </div>
      <p className="mt-2 text-sm font-semibold text-slate-950">{value}</p>
    </div>
  );
}

function FlagBadge({ label }: { label: string }) {
  return (
    <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
      {label}
    </span>
  );
}

function DirectoryPill({ label }: { label: string }) {
  return (
    <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
      {label}
    </span>
  );
}

function ScopePanel({
  title,
  emptyTitle,
  emptyText,
  children,
}: {
  title: string;
  emptyTitle: string;
  emptyText: string;
  children: React.ReactNode;
}) {
  const hasContent = Boolean(children);

  return (
    <div className="rounded-[24px] border border-slate-200 bg-white">
      <div className="border-b border-slate-100 px-5 py-4">
        <p className="text-sm font-semibold text-slate-950">{title}</p>
      </div>

      <div className="px-5 py-5">
        {hasContent ? children : <EmptyState title={emptyTitle} text={emptyText} compact />}
      </div>
    </div>
  );
}

function ScopeItem({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="rounded-[18px] border border-slate-200 bg-slate-50 px-4 py-4">
      <p className="text-sm font-semibold text-slate-950">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
    </div>
  );
}

function EmptyState({
  title,
  text,
  compact = false,
}: {
  title: string;
  text: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cx(
        "rounded-[24px] border border-dashed border-slate-300 bg-slate-50 text-center",
        compact ? "px-4 py-6" : "px-5 py-10",
      )}
    >
      <p className="text-sm font-semibold text-slate-950">{title}</p>
      <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
    </div>
  );
}

function CampaignForm({
  form,
  setForm,
  events,
  ticketTypes,
  onSubmit,
  submitLabel,
  canEditScope,
  canEditDiscountType,
  isLoading,
}: {
  form: CampaignComposerState;
  setForm: React.Dispatch<React.SetStateAction<CampaignComposerState>>;
  events: EventRecord[];
  ticketTypes: TicketTypeRecord[];
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  submitLabel: string;
  canEditScope: boolean;
  canEditDiscountType: boolean;
  isLoading: boolean;
}) {
  return (
    <form onSubmit={(event) => void onSubmit(event)} className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <FieldLabel>Campaign name</FieldLabel>
          <FieldInput
            value={form.name}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, name: event.target.value }))
            }
            placeholder="Campaign name"
          />
        </div>

        <div>
          <FieldLabel>Slug</FieldLabel>
          <FieldInput
            value={form.slug}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, slug: event.target.value }))
            }
            placeholder="Slug"
          />
        </div>
      </div>

      <div>
        <FieldLabel>Description</FieldLabel>
        <FieldTextarea
          value={form.description}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, description: event.target.value }))
          }
          rows={3}
          placeholder="Campaign description"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div>
          <FieldLabel>Discount type</FieldLabel>
          <FieldSelect
            value={form.discountType}
            disabled={!canEditDiscountType}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                discountType: event.target.value as DiscountType,
              }))
            }
            className="disabled:cursor-not-allowed disabled:bg-slate-100"
          >
            <option value="PERCENTAGE">PERCENTAGE</option>
            <option value="FIXED_AMOUNT">FIXED_AMOUNT</option>
          </FieldSelect>
        </div>

        <div>
          <FieldLabel>Discount value</FieldLabel>
          <FieldInput
            value={form.discountValue}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, discountValue: event.target.value }))
            }
            placeholder="Discount value"
          />
        </div>

        <div>
          <FieldLabel>Currency</FieldLabel>
          <FieldInput
            value={form.currency}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                currency: event.target.value.toUpperCase(),
              }))
            }
            placeholder="Currency"
          />
        </div>

        <div>
          <FieldLabel>Min order amount</FieldLabel>
          <FieldInput
            value={form.minOrderAmount}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, minOrderAmount: event.target.value }))
            }
            placeholder="Min order amount"
          />
        </div>
      </div>

      {!canEditDiscountType ? (
        <div className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-600">
          Discount type is locked after campaign creation to stay aligned with the current backend promotion contract.
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div>
          <FieldLabel>Starts at</FieldLabel>
          <FieldInput
            type="datetime-local"
            value={form.startsAt}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, startsAt: event.target.value }))
            }
          />
        </div>

        <div>
          <FieldLabel>Ends at</FieldLabel>
          <FieldInput
            type="datetime-local"
            value={form.endsAt}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, endsAt: event.target.value }))
            }
          />
        </div>

        <div>
          <FieldLabel>Usage limit</FieldLabel>
          <FieldInput
            value={form.usageLimit}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, usageLimit: event.target.value }))
            }
            placeholder="Usage limit"
          />
        </div>

        <div>
          <FieldLabel>Per-user limit</FieldLabel>
          <FieldInput
            value={form.perUserLimit}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, perUserLimit: event.target.value }))
            }
            placeholder="Per-user limit"
          />
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {CAMPAIGN_BOOLEAN_FIELDS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() =>
              setForm((prev) => ({
                ...prev,
                [key]: !prev[key],
              }))
            }
            className={cx(
              "flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-medium transition",
              form[key]
                ? "border-brand-200 bg-brand-50 text-brand-700"
                : "border-slate-200 bg-slate-50 text-slate-700",
            )}
          >
            <span>{label}</span>
            <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold uppercase text-slate-500">
              {form[key] ? "On" : "Off"}
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-[24px] border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-4">
            <p className="text-sm font-semibold text-slate-950">Event scope</p>
            <p className="mt-1 text-sm text-slate-500">
              {canEditScope
                ? "Choose the events this campaign can touch."
                : "Scope is locked after campaign creation."}
            </p>
          </div>

          <div className="space-y-3 px-5 py-5">
            {events.length ? (
              events.map((event) => (
                <button
                  key={event.id}
                  type="button"
                  disabled={!canEditScope}
                  onClick={() =>
                    setForm((prev) => {
                      const nextEventIds = prev.eventIds.includes(event.id)
                        ? prev.eventIds.filter((item) => item !== event.id)
                        : [...prev.eventIds, event.id];

                      const nextTicketTypeIds =
                        nextEventIds.length === 0
                          ? prev.ticketTypeIds
                          : prev.ticketTypeIds.filter((ticketTypeId) =>
                              ticketTypes.some(
                                (ticketType) =>
                                  ticketType.id === ticketTypeId &&
                                  nextEventIds.includes(ticketType.eventId),
                              ),
                            );

                      return {
                        ...prev,
                        eventIds: nextEventIds,
                        ticketTypeIds: nextTicketTypeIds,
                      };
                    })
                  }
                  className={cx(
                    "w-full rounded-[18px] border px-4 py-4 text-left transition",
                    form.eventIds.includes(event.id)
                      ? "border-brand-200 bg-brand-50/60"
                      : "border-slate-200 bg-slate-50",
                    !canEditScope && "cursor-not-allowed opacity-70",
                  )}
                >
                  <p className="text-sm font-semibold text-slate-950">{event.title}</p>
                  <p className="mt-1 text-sm text-slate-500">{event.slug}</p>
                </button>
              ))
            ) : (
              <EmptyState
                title="No workspace events"
                text="Events need to exist before campaign scoping can be narrowed."
                compact
              />
            )}
          </div>
        </div>

        <div className="rounded-[24px] border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-4">
            <p className="text-sm font-semibold text-slate-950">Ticket scope</p>
            <p className="mt-1 text-sm text-slate-500">
              Narrow further to specific commercial inventory.
            </p>
          </div>

          <div className="space-y-3 px-5 py-5">
            {ticketTypes.length ? (
              ticketTypes.map((ticketType) => (
                <button
                  key={ticketType.id}
                  type="button"
                  disabled={!canEditScope}
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      ticketTypeIds: prev.ticketTypeIds.includes(ticketType.id)
                        ? prev.ticketTypeIds.filter((item) => item !== ticketType.id)
                        : [...prev.ticketTypeIds, ticketType.id],
                    }))
                  }
                  className={cx(
                    "w-full rounded-[18px] border px-4 py-4 text-left transition",
                    form.ticketTypeIds.includes(ticketType.id)
                      ? "border-brand-200 bg-brand-50/60"
                      : "border-slate-200 bg-slate-50",
                    !canEditScope && "cursor-not-allowed opacity-70",
                  )}
                >
                  <p className="text-sm font-semibold text-slate-950">
                    {ticketType.name}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {ticketType.code} - {ticketType.eventId}
                  </p>
                </button>
              ))
            ) : (
              <EmptyState
                title="No ticket catalog"
                text="Ticket scopes become available once event catalogs are loaded."
                compact
              />
            )}
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 px-4 py-3 text-sm font-semibold text-white shadow-brand-sm transition hover:bg-brand-600 disabled:opacity-50"
      >
        <BadgePercent className="h-4 w-4" />
        {submitLabel}
      </button>
    </form>
  );
}

function CodeForm({
  form,
  setForm,
  onSubmit,
  submitLabel,
  isLoading,
}: {
  form: CodeComposerState;
  setForm: React.Dispatch<React.SetStateAction<CodeComposerState>>;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  submitLabel: string;
  isLoading: boolean;
}) {
  return (
    <form onSubmit={(event) => void onSubmit(event)} className="space-y-5">
      <div className={cx("grid gap-4", form.id ? "md:grid-cols-2" : "md:grid-cols-1")}>
        <div>
          <FieldLabel>Promotion code</FieldLabel>
          <FieldInput
            value={form.code}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, code: event.target.value.toUpperCase() }))
            }
            placeholder="Promo code"
            disabled={!!form.id}
            className="disabled:bg-slate-100"
          />
        </div>

        {form.id ? (
          <div>
            <FieldLabel>Status</FieldLabel>
            <FieldSelect
              value={form.status}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  status: event.target.value as PromotionCodeStatus,
                }))
              }
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="EXPIRED">EXPIRED</option>
            </FieldSelect>
          </div>
        ) : null}
      </div>

      {!form.id ? (
        <div className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-600">
          New promotion codes are created in their default active lifecycle. Status controls become available after creation.
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <FieldLabel>Usage limit</FieldLabel>
          <FieldInput
            value={form.usageLimit}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, usageLimit: event.target.value }))
            }
            placeholder="Usage limit"
          />
        </div>

        <div>
          <FieldLabel>Per-user limit</FieldLabel>
          <FieldInput
            value={form.perUserLimit}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, perUserLimit: event.target.value }))
            }
            placeholder="Per-user limit"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <FieldLabel>Starts at</FieldLabel>
          <FieldInput
            type="datetime-local"
            value={form.startsAt}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, startsAt: event.target.value }))
            }
          />
        </div>

        <div>
          <FieldLabel>Ends at</FieldLabel>
          <FieldInput
            type="datetime-local"
            value={form.endsAt}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, endsAt: event.target.value }))
            }
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 px-4 py-3 text-sm font-semibold text-white shadow-brand-sm transition hover:bg-brand-600 disabled:opacity-50"
      >
        <Ticket className="h-4 w-4" />
        {submitLabel}
      </button>
    </form>
  );
}