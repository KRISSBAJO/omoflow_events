"use client";

import { CheckCircle2, Clock3, PauseCircle, ShieldX, Archive } from "lucide-react";
import type { UserStatus } from "@/types/user";

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  const config =
    status === "ACTIVE"
      ? {
          icon: CheckCircle2,
          label: "Active",
          className:
            "border border-emerald-200 bg-emerald-50 text-emerald-700",
        }
      : status === "INVITED"
        ? {
            icon: Clock3,
            label: "Invited",
            className: "border border-blue-200 bg-blue-50 text-blue-700",
          }
        : status === "SUSPENDED"
          ? {
              icon: PauseCircle,
              label: "Suspended",
              className:
                "border border-amber-200 bg-amber-50 text-amber-700",
            }
          : status === "DISABLED"
            ? {
                icon: ShieldX,
                label: "Disabled",
                className:
                  "border border-orange-200 bg-orange-50 text-orange-700",
              }
            : {
                icon: Archive,
                label: "Archived",
                className:
                  "border border-slate-200 bg-slate-100 text-slate-700",
              };

  const Icon = config.icon;

  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold",
        config.className,
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {config.label}
    </span>
  );
}