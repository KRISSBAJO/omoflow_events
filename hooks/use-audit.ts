"use client";

import { useCallback, useState } from "react";
import { auditService } from "@/services/audit.service";
import type { AuditListResponse, AuditLogRecord, AuditQueryParams } from "@/types/audit";

type AuditMeta = Omit<AuditListResponse, "items">;

const DEFAULT_META: AuditMeta = {
  total: 0,
  page: 1,
  pageSize: 20,
  totalPages: 0,
};

export function useAudit() {
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [meta, setMeta] = useState<AuditMeta>(DEFAULT_META);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const clearError = useCallback(() => {
    setError("");
  }, []);

  const loadAuditLogs = useCallback(async (params: AuditQueryParams = {}) => {
    try {
      setError("");
      setIsLoading(true);
      const data = await auditService.findAll(params);
      setLogs(data.items);
      setMeta({
        total: data.total,
        page: data.page,
        pageSize: data.pageSize,
        totalPages: data.totalPages,
      });
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load audit logs";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    logs,
    meta,
    isLoading,
    error,
    clearError,
    loadAuditLogs,
  };
}
