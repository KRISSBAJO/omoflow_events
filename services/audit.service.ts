import { apiRequest } from "@/lib/api-client";
import type { AuditListResponse, AuditQueryParams } from "@/types/audit";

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

export const auditService = {
  async findAll(params: AuditQueryParams = {}) {
    return apiRequest<AuditListResponse>(`/audit${buildQueryString(params)}`, {
      method: "GET",
      auth: true,
    });
  },
};
