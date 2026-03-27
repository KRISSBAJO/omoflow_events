import type { UserRecord } from "@/types/user";

export function getUserDisplayName(user?: UserRecord | null) {
  if (!user) return "User";

  const displayName = user.profile?.displayName?.trim();
  if (displayName) return displayName;

  const fullName = [
    user.profile?.firstName?.trim(),
    user.profile?.lastName?.trim(),
  ]
    .filter(Boolean)
    .join(" ")
    .trim();

  if (fullName) return fullName;

  return user.username || user.email || "User";
}