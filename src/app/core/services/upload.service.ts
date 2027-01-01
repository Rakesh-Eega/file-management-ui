import { Injectable } from '@angular/core';
import { BlockBlobClient } from '@azure/storage-blob';

import { UPLOAD_CONFIG } from '../config/upload.config';

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

@Injectable({
  providedIn: 'root'
})
export class UploadService {

  async uploadFile(
    file: File,
    uploadUrl: string,
    onProgress: (progress: UploadProgress) => void,
    abortSignal: AbortSignal
  ): Promise<void> {

    // SAS URL is used directly.
    // Do not attach the Entra API access token here.
    const blockBlobClient = new BlockBlobClient(uploadUrl);

    await blockBlobClient.uploadData(file, {
      blockSize: UPLOAD_CONFIG.blockSize,
      concurrency: UPLOAD_CONFIG.concurrency,

      blobHTTPHeaders: {
        blobContentType: file.type || 'application/octet-stream'
      },

      abortSignal,

      onProgress: (event) => {
        const loaded = event.loadedBytes;

        onProgress({
          loaded,
          total: file.size,
          percentage: Math.min(
            100,
            Math.round((loaded / file.size) * 100)
          )
        });
      }
    });
  }
}