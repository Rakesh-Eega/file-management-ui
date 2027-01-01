export interface InitiateUploadRequest {
  fileName: string;
  contentType: string;
  fileSize: number;
}

export interface InitiateUploadResponse {
  uploadSessionId: string;
  blobName: string;
  uploadUrl: string;
  expiresAt: string;
}

export interface CompleteUploadRequest {
  uploadSessionId: string;
}

export interface CompleteUploadResponse {
  fileId: string;
  fileName: string;
  fileSize: number;
  contentType: string;
  status: string;
  createdAt: string;
}

export interface FileListItem {
  id: string;
  fileName: string;
  contentType: string;
  fileSize: number;
  status: string;
  createdAt: string;
  modifiedAt?: string;
}

export interface PagedResponse<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface RenameFileRequest {
  newFileName: string;
}

export interface DownloadFileResponse {
  fileName: string;
  downloadUrl: string;
  expiresAt: string;
}