"use client";

import type { ReactNode } from "react";

type SectionHeadingProps = {
  kicker?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  align?: "left" | "center";
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function SectionHeading({
  kicker,
  title,
  description,
  action,
  align = "left",
}: SectionHeadingProps) {
  return (
    <div
      className={cx(
        "flex flex-col gap-5 md:flex-row md:items-end md:justify-between",
        align === "center" && "items-center text-center md:flex-col md:items-center"
      )}
    >
      <div className={cx("max-w-3xl", align === "center" && "mx-auto")}>
        {kicker ? (
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D28FF]">
            {kicker}
          </p>
        ) : null}

        <h2 className="mt-3 text-[2rem] font-semibold tracking-[-0.045em] text-slate-950 md:text-[2.5rem]">
          {title}
        </h2>

        {description ? (
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 md:text-base">
            {description}
          </p>
        ) : null}
      </div>

      {action ? (
        <div
          className={cx(
            "shrink-0",
            align === "center" && "md:mt-2"
          )}
        >
          {action}
        </div>
      ) : null}
    </div>
  );
}