
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FileUploadService } from './services/file-upload.service';

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './upload.component.html'
})
export class UploadComponent {

  selectedFile?: File;

  progress = 0;

  uploading = false;

  message = '';

  constructor(
    private fileUploadService: FileUploadService
  ) {}

  onFileSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    this.selectedFile = input.files?.[0];

    this.progress = 0;

    this.message = '';
  }

  async upload(): Promise<void> {

    if (!this.selectedFile || this.uploading) {
      return;
    }

    this.uploading = true;

    this.message = 'Uploading...';

    try {

      await this.fileUploadService.uploadFile(
        this.selectedFile,
        progress => {
          this.progress = progress.percentage;
        }
      );

      this.message = 'File uploaded successfully!';

    } catch (error) {

      console.error('Upload failed', error);

      this.message = 'Upload failed. Please retry.';

    } finally {

      this.uploading = false;
    }
  }
}