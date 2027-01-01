
import { Injectable } from '@angular/core';
import { BlockBlobClient } from '@azure/storage-blob';

import { UploadProgress } from '../models/upload.model';

@Injectable({
  providedIn: 'root'
})
export class AzureBlobUploadService {

  async upload(
    file: File,
    uploadUrl: string,
    onProgress: (progress: UploadProgress) => void
  ): Promise<void> {

    const blockBlobClient =
      new BlockBlobClient(uploadUrl);

    const blockSize = 8 * 1024 * 1024;

    await blockBlobClient.uploadData(file, {

      blockSize,

      maxSingleShotSize: blockSize,

      concurrency: 4,

      blobHTTPHeaders: {
        blobContentType: file.type
      },

      onProgress: (progress) => {

        const percentage = Math.round(
          (progress.loadedBytes / file.size) * 100
        );

        onProgress({
          percentage,
          loadedBytes: progress.loadedBytes,
          totalBytes: file.size
        });
      }
    });
  }
}