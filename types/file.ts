export interface UploadedFileRecord {
  key: string;
  bucket: string;
  region: string;
  url: string;
}

export interface DeleteFileResult {
  deleted: boolean;
  key: string;
}

export interface UploadFilePayload {
  file: File | Blob;
  filename?: string;
  folder?: string;
}
