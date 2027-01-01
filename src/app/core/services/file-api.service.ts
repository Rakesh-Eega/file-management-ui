import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  FileListItem,
  PagedResponse,
  DownloadFileResponse,
  RenameFileRequest,
  InitiateUploadRequest,
  InitiateUploadResponse,
  CompleteUploadRequest,
  CompleteUploadResponse
} from '../models/file.models';

@Injectable({
  providedIn: 'root'
})
export class FileApiService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = environment.apiBaseUrl;

  getFiles(
    pageNumber = 1,
    pageSize = 20,
    search?: string,
    contentType?: string
  ): Observable<PagedResponse<FileListItem>> {

    let params = new HttpParams()
      .set('pageNumber', pageNumber)
      .set('pageSize', pageSize);

    if (search?.trim()) {
      params = params.set('search', search.trim());
    }

    if (contentType) {
      params = params.set('contentType', contentType);
    }

    return this.http.get<PagedResponse<FileListItem>>(
      `${this.apiUrl}/files`,
      { params }
    );
  }

  initiateUpload(
    request: InitiateUploadRequest
  ): Observable<InitiateUploadResponse> {

    return this.http.post<InitiateUploadResponse>(
      `${this.apiUrl}/uploads/initiate`,
      request
    );
  }

  completeUpload(
    request: CompleteUploadRequest
  ): Observable<CompleteUploadResponse> {

    return this.http.post<CompleteUploadResponse>(
      `${this.apiUrl}/uploads/complete`,
      request
    );
  }

  getDownloadUrl(fileId: string): Observable<DownloadFileResponse> {

    return this.http.get<DownloadFileResponse>(
      `${this.apiUrl}/files/${fileId}/download`
    );
  }

  renameFile(
    fileId: string,
    request: RenameFileRequest
  ): Observable<void> {

    return this.http.patch<void>(
      `${this.apiUrl}/files/${fileId}/rename`,
      request
    );
  }

  deleteFile(fileId: string): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/files/${fileId}`
    );
  }
}