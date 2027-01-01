
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { UploadApiService } from './upload-api.service';
import { AzureBlobUploadService } from './azure-blob-upload.service';

import { UploadProgress } from '../models/upload.model';

@Injectable({
  providedIn: 'root'
})
export class FileUploadService {

  constructor(
    private uploadApi: UploadApiService,
    private blobUpload: AzureBlobUploadService
  ) {}

  async uploadFile(
    file: File,
    onProgress: (progress: UploadProgress) => void
  ): Promise<void> {

    // Step 1: Ask API for upload permission.
    const ticket = await firstValueFrom(
      this.uploadApi.initiateUpload({
        fileName: file.name,
        contentType: file.type || 'application/octet-stream',
        fileSize: file.size
      })
    );

    // Step 2: Upload directly to Azure Blob Storage.
    await this.blobUpload.upload(
      file,
      ticket.uploadUrl,
      onProgress
    );

    // Step 3: Verify upload through API.
    await firstValueFrom(
      this.uploadApi.completeUpload({
        blobName: ticket.blobName,
        expectedSize: file.size
      })
    );
  }
}