import {
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  firstValueFrom
} from 'rxjs';

import { UploadService } from
  '../../../core/services/upload.service';

import { FileApiService } from
  '../../../core/services/file-api.service';

import { UploadProgress } from
  '../../../core/services/upload.service';

import {
  FileListItem
} from '../../../core/models/file.models';

interface UploadItem {
  file: File;
  progress: number;
  status: 'Pending' | 'Uploading' | 'Completed' | 'Failed' | 'Cancelled';
  error?: string;
  abortController?: AbortController;
}

@Component({
  selector: 'app-file-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './file-list.component.html',
  styleUrl: './file-list.component.scss'
})
export class FileListComponent implements OnInit {

  private readonly fileApiService = inject(FileApiService);
  private readonly uploadService = inject(UploadService);

  files: FileListItem[] = [];

  uploadItems: UploadItem[] = [];

  searchTerm = '';
  selectedContentType = '';

  pageNumber = 1;
  pageSize = 20;
  totalCount = 0;
  totalPages = 0;

  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadFiles();
  }

  async loadFiles(): Promise<void> {

    this.loading = true;
    this.errorMessage = '';

    try {

      const result = await firstValueFrom(
        this.fileApiService.getFiles(
          this.pageNumber,
          this.pageSize,
          this.searchTerm,
          this.selectedContentType
        )
      );

      this.files = result.items;
      this.totalCount = result.totalCount;
      this.totalPages = result.totalPages;

    } catch (error) {

      console.error('Unable to load files', error);
      this.errorMessage = 'Unable to load files. Please try again.';

    } finally {

      this.loading = false;
    }
  }

  async onFilesSelected(event: Event): Promise<void> {

    const input = event.target as HTMLInputElement;

    if (!input.files?.length) {
      return;
    }

    const selectedFiles = Array.from(input.files);

    for (const file of selectedFiles) {
      await this.uploadFile(file);
    }

    input.value = '';

    await this.loadFiles();
  }

 async uploadFile(file: File): Promise<void> {

  const item: UploadItem = {
    file,
    progress: 0,
    status: 'Pending'
  };

  this.uploadItems.push(item);

  const abortController = new AbortController();
  item.abortController = abortController;

  try {

    item.status = 'Uploading';

    // Step 1: Initiate upload through API.
    const session = await firstValueFrom(
      this.fileApiService.initiateUpload({
        fileName: file.name,
        contentType: file.type || 'application/octet-stream',
        fileSize: file.size
      })
    );

    // Step 2: Upload directly to Azure Blob.
    await this.uploadService.uploadFile(
      file,
      session.uploadUrl,
      (progress: UploadProgress) => {
        item.progress = progress.percentage;
      },
      abortController.signal
    );

    // Step 3: Complete upload through API.
    await firstValueFrom(
      this.fileApiService.completeUpload({
        uploadSessionId: session.uploadSessionId
      })
    );

    item.progress = 100;
    item.status = 'Completed';

  } catch (error: unknown) {

    if (abortController.signal.aborted) {

      item.status = 'Cancelled';

    } else {

      item.status = 'Failed';

      item.error = error instanceof Error
        ? error.message
        : 'Upload failed';

      console.error('Upload failed:', error);
    }
  }
}
cancelUpload(item: UploadItem): void {
  item.abortController?.abort();
}

  

  async search(): Promise<void> {

    this.pageNumber = 1;
    await this.loadFiles();
  }

  async clearFilters(): Promise<void> {

    this.searchTerm = '';
    this.selectedContentType = '';
    this.pageNumber = 1;

    await this.loadFiles();
  }

  async nextPage(): Promise<void> {

    if (this.pageNumber >= this.totalPages) {
      return;
    }

    this.pageNumber++;
    await this.loadFiles();
  }

  async previousPage(): Promise<void> {

    if (this.pageNumber <= 1) {
      return;
    }

    this.pageNumber--;
    await this.loadFiles();
  }

  async downloadFile(file: FileListItem): Promise<void> {

    try {

      const response = await firstValueFrom(
        this.fileApiService.getDownloadUrl(file.id)
      );

      const anchor = document.createElement('a');

      anchor.href = response.downloadUrl;
      anchor.download = response.fileName;
      anchor.rel = 'noopener';

      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

    } catch (error) {

      console.error('Download failed', error);
      this.errorMessage = 'Unable to download the file.';
    }
  }

  async renameFile(file: FileListItem): Promise<void> {

    const newFileName = window.prompt(
      'Enter the new file name:',
      file.fileName
    );

    if (!newFileName?.trim() || newFileName === file.fileName) {
      return;
    }

    try {

      await firstValueFrom(
        this.fileApiService.renameFile(file.id, {
          newFileName: newFileName.trim()
        })
      );

      await this.loadFiles();

    } catch (error) {

      console.error('Rename failed', error);
      this.errorMessage = 'Unable to rename the file.';
    }
  }

  async deleteFile(file: FileListItem): Promise<void> {

    const confirmed = window.confirm(
      `Are you sure you want to delete ${file.fileName}?`
    );

    if (!confirmed) {
      return;
    }

    try {

      await firstValueFrom(
        this.fileApiService.deleteFile(file.id)
      );

      await this.loadFiles();

    } catch (error) {

      console.error('Delete failed', error);
      this.errorMessage = 'Unable to delete the file.';
    }
  }

  formatFileSize(bytes: number): string {

    if (bytes === 0) {
      return '0 Bytes';
    }

    const units = ['Bytes', 'KB', 'MB', 'GB'];

    const index = Math.floor(
      Math.log(bytes) / Math.log(1024)
    );

    const size = bytes / Math.pow(1024, index);

    return `${size.toFixed(2)} ${units[index]}`;
  }

  trackByFileId(index: number, file: FileListItem): string {
  return file.id;
}
}