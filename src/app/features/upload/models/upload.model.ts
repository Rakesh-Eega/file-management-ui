export interface InitiateUploadRequest {
  fileName: string;
  contentType: string;
  fileSize: number;
}

export interface UploadTicket {
  blobName: string;
  uploadUrl: string;
  expiresAt: string;
  contentType: string;
  maxFileSizeBytes: number;
}

export interface CompleteUploadRequest {
  blobName: string;
  fileSize: number;
}

export interface UploadProgress {
  percentage: number;
  loadedBytes: number;
  totalBytes: number;
}