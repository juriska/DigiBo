import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../material.module';

@Component({
  selector: 'app-document-viewer',
  standalone: true,
  imports: [CommonModule, MaterialModule],
  templateUrl: './document-viewer.component.html',
  styleUrls: ['./document-viewer.component.scss']
})
export class DocumentViewerComponent implements OnInit, OnDestroy {
  @Input() documentId: string = '';
  @Input() documentTitle: string = 'Document Details';
  @Input() isOpen: boolean = false;
  @Input() baseUrl: string = 'https://example.com/document'; // Mock URL для демонстрации
  @Input() width: string = '600px';
  
  @Output() close = new EventEmitter<void>();
  @Output() documentLoaded = new EventEmitter<string>();

  iframeUrl: string = '';
  isLoading: boolean = true;
  hasError: boolean = false;

  ngOnInit(): void {
    this.updateIframeUrl();
  }

  ngOnDestroy(): void {
    // Cleanup if needed
  }

  private updateIframeUrl(): void {
    if (this.documentId) {
      // Mock URL - в реальном проекте здесь будет URL вашей системы документооборота
      this.iframeUrl = `${this.baseUrl}/${this.documentId}`;
      this.isLoading = true;
      this.hasError = false;
    }
  }

  onIframeLoad(): void {
    this.isLoading = false;
    this.documentLoaded.emit(this.documentId);
  }

  onIframeError(): void {
    this.isLoading = false;
    this.hasError = true;
  }

  onClose(): void {
    this.close.emit();
  }

  onRefresh(): void {
    this.isLoading = true;
    this.hasError = false;
    // Force iframe reload by updating the URL
    const currentUrl = this.iframeUrl;
    this.iframeUrl = '';
    setTimeout(() => {
      this.iframeUrl = currentUrl;
    }, 100);
  }

  // Mock data for demonstration
  getMockDocumentData(): any {
    return {
      id: this.documentId,
      title: this.documentTitle,
      type: 'Free Form Order',
      status: 'Approved',
      createdDate: new Date().toLocaleDateString(),
      amount: '$15,000',
      description: 'Office supplies order for Q1 2024',
      createdBy: 'John Doe',
      approvedBy: 'Jane Smith',
      lastModified: new Date().toLocaleDateString()
    };
  }
}
