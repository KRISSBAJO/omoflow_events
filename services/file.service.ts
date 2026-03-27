import { apiRequest } from "@/lib/api-client";
import type {
  DeleteFileResult,
  UploadedFileRecord,
  UploadFilePayload,
} from "@/types/file";

export const fileService = {
  async upload(payload: UploadFilePayload) {
    const formData = new FormData();

    if (payload.file instanceof File) {
      formData.append("file", payload.file);
    } else {
      formData.append("file", payload.file, payload.filename ?? "upload.bin");
    }

    if (payload.folder) {
      formData.append("folder", payload.folder);
    }

    return apiRequest<UploadedFileRecord>("/files/upload", {
      method: "POST",
      auth: false,
      body: formData,
    });
  },

  async delete(key: string) {
    return apiRequest<DeleteFileResult>(`/files/${encodeURIComponent(key)}`, {
      method: "DELETE",
      auth: false,
    });
  },
};
