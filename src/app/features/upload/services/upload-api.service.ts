import { Injectable } from '@angular/core';

import {
  HttpClient
} from '@angular/common/http';

import { environment } from
  '../../../../environments/environment';

import { Observable } from 'rxjs';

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
  expectedSize: number;
}

export interface CompleteUploadResponse {
  message: string;
  blobName: string;
}

@Injectable({
  providedIn: 'root'
})
export class UploadApiService {

  private readonly apiUrl =
    `${environment.apiBaseUrl}/uploads`;

  constructor(
    private http: HttpClient
  ) {}

  initiateUpload(
    request: InitiateUploadRequest
  ): Observable<UploadTicket> {

    return this.http.post<UploadTicket>(
      `${this.apiUrl}/initiate`,
      request
    );
  }

  completeUpload(
    request: CompleteUploadRequest
  ): Observable<CompleteUploadResponse> {

    return this.http.post<CompleteUploadResponse>(
      `${this.apiUrl}/complete`,
      request
    );
  }
}