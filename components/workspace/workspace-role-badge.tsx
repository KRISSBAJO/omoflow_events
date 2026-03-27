type WorkspaceRoleBadgeProps = {
  role?: string | null;
};

function getRoleClasses(role?: string | null) {
  switch (role) {
    case "OWNER":
      return "bg-purple-100 text-purple-700";
    case "ADMIN":
      return "bg-blue-100 text-blue-700";
    case "EVENT_MANAGER":
      return "bg-emerald-100 text-emerald-700";
    case "TICKETING_MANAGER":
      return "bg-amber-100 text-amber-700";
    case "FINANCE_VIEWER":
      return "bg-cyan-100 text-cyan-700";
    case "SUPPORT":
      return "bg-slate-100 text-slate-700";
    case "READ_ONLY_ANALYST":
      return "bg-neutral-100 text-neutral-700";
    default:
      return "bg-neutral-100 text-neutral-700";
  }
}

export function WorkspaceRoleBadge({ role }: WorkspaceRoleBadgeProps) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getRoleClasses(
        role,
      )}`}
    >
      {role ?? "UNKNOWN"}
    </span>
  );
}

export default WorkspaceRoleBadge;