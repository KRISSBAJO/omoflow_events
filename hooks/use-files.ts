"use client";

import { useCallback, useState } from "react";
import { fileService } from "@/services/file.service";
import type {
  DeleteFileResult,
  UploadedFileRecord,
  UploadFilePayload,
} from "@/types/file";

export function useFiles() {
  const [lastUploadedFile, setLastUploadedFile] =
    useState<UploadedFileRecord | null>(null);
  const [lastDeleteResult, setLastDeleteResult] =
    useState<DeleteFileResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const clearError = useCallback(() => {
    setError("");
  }, []);

  const uploadFile = useCallback(async (payload: UploadFilePayload) => {
    try {
      setError("");
      setIsLoading(true);
      const uploaded = await fileService.upload(payload);
      setLastUploadedFile(uploaded);
      return uploaded;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to upload file";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteFile = useCallback(async (key: string) => {
    try {
      setError("");
      setIsLoading(true);
      const result = await fileService.delete(key);
      setLastDeleteResult(result);
      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to delete file";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    lastUploadedFile,
    lastDeleteResult,
    isLoading,
    error,
    clearError,
    uploadFile,
    deleteFile,
  };
}
