import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { QrCodeComponent } from 'ng-qrcode';
import { FrontendQrGeneratorService, QrCodeData } from '../../services/frontend-qr-generator.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-qr-code-generator',
  standalone: true,
  imports: [CommonModule, FormsModule, QrCodeComponent],
  template: `
    <!-- Auto-refresh indicator -->
    <div class="auto-refresh-indicator" *ngIf="currentQrData">
      <i class="fas fa-sync-alt me-2"></i>
      Auto-refresh: ON
    </div>

    <div class="row justify-content-center">
      <div class="col-lg-8">
        <!-- Loading State -->
        <div class="card mb-4" *ngIf="!currentQrData">
          <div class="card-body text-center">
            <h3 class="card-title mb-4">
              <i class="fas fa-cog me-2"></i>
              Initializing Frontend QR Code Generation
            </h3>
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
            <p class="mt-3 mb-0">Generating QR code with fixed account and issuer...</p>
          </div>
        </div>

        <!-- Fixed Session Info -->
        <div class="fixed-session-info" *ngIf="currentQrData">
          <h4><i class="fas fa-info-circle me-2"></i>Frontend QR Generation</h4>
          <p>Account: {{ currentQrData.accountName }} | Issuer: {{ currentQrData.issuer }} | Auto-refresh every 30 seconds</p>
        </div>

        <!-- QR Code Display -->
        <div class="card" *ngIf="currentQrData">
          <div class="card-body">
                              <div class="d-flex justify-content-between align-items-center mb-4">
                    <h3 class="card-title mb-0">
                      <i class="fas fa-qrcode me-2"></i>
                      Dynamic QR Code
                    </h3>
                    <div class="text-muted small">
                      <i class="fas fa-info-circle me-1"></i>
                      Auto-refresh every 30s
                    </div>
                  </div>

            <!-- Session Info -->
            <div class="session-info">
              <div class="row">
                <div class="col-md-4">
                  <strong><i class="fas fa-user me-2"></i>Account:</strong> {{ currentQrData.accountName }}
                </div>
                <div class="col-md-4">
                  <strong><i class="fas fa-building me-2"></i>Issuer:</strong> {{ currentQrData.issuer }}
                </div>
                <div class="col-md-4">
                  <strong><i class="fas fa-clock me-2"></i>Last Updated:</strong> 
                  {{ formatDateTime(currentQrData.lastRefreshed) }}
                </div>
              </div>
            </div>

            <!-- QR Code -->
            <div class="qr-code-container">
              <div class="qr-overlay-container" *ngIf="currentQrData">
                <qr-code 
                  [value]="getSampleUrl()" 
                  [size]="300"
                  [errorCorrectionLevel]="'M'"
                ></qr-code>
                <img class="qr-center-logo" [src]="centerImageUrl" alt="center icon" />
              </div>
              <div class="loading" *ngIf="!currentQrData">
                <div class="spinner-border" role="status">
                  <span class="visually-hidden">Loading...</span>
                </div>
              </div>
            </div>

            <!-- OTP Code -->
            <div class="text-center mb-4">
              <h5 class="mb-2">
                <i class="fas fa-key me-2"></i>
                Current OTP Code
                <span class="badge bg-success ms-2" *ngIf="otpCodeChanged">
                  <i class="fas fa-sync-alt me-1"></i>Updated!
                </span>
              </h5>
              <div class="otp-code" [class.otp-code-updated]="otpCodeChanged">{{ currentQrData.otpCode }}</div>
            </div>

            <!-- Backend Verification URL -->
            <div class="text-center mb-4">
              <h6 class="mb-2">
                <i class="fas fa-server me-2"></i>
                Backend Verification Link:
              </h6>
              <div class="sample-url-container">
                <div class="sample-url">
                  <code>{{ getSampleUrl() }}</code>
                </div>
                <button 
                  class="btn btn-outline-primary btn-sm copy-btn"
                  (click)="copyUrlToClipboard()"
                  [disabled]="!currentQrData"
                  title="Copy URL to clipboard"
                >
                  <i class="fas fa-copy me-1"></i>
                  Copy
                </button>
              </div>
              <small class="text-muted">
                <i class="fas fa-info-circle me-1"></i>
                This backend verification URL is encoded in the QR code above
              </small>
            </div>

            <!-- Timer -->
            <div class="text-center">
              <div class="timer">
                <i class="fas fa-clock me-2"></i>
                Next refresh in: {{ formatTime(currentQrData.timeRemaining) }}
              </div>
              <div class="progress mt-2" style="height: 8px;">
                <div 
                  class="progress-bar bg-primary" 
                  role="progressbar" 
                  [style.width.%]="getProgressPercentage()"
                  [attr.aria-valuenow]="currentQrData.timeRemaining"
                  aria-valuemin="0" 
                  aria-valuemax="30"
                ></div>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="text-center mt-4">
              <button 
                class="btn btn-success me-2"
                (click)="refreshQrCode()"
                [disabled]="isLoading"
              >
                <i class="fas fa-sync-alt me-2"></i>
                Refresh Now
              </button>
              <button 
                class="btn btn-warning"
                (click)="restartQrGeneration()"
                [disabled]="isLoading"
              >
                <i class="fas fa-redo me-2"></i>
                Restart Generation
              </button>
            </div>
          </div>
        </div>

        <!-- Error Messages -->
        <div class="alert alert-danger mt-3" *ngIf="errorMessage">
          <i class="fas fa-exclamation-triangle me-2"></i>
          {{ errorMessage }}
        </div>

        <!-- Success Messages -->
        <div class="alert alert-success mt-3" *ngIf="successMessage">
          <i class="fas fa-check-circle me-2"></i>
          {{ successMessage }}
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class QrCodeGeneratorComponent implements OnInit, OnDestroy {
  currentQrData: QrCodeData | null = null;
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  otpCodeChanged = false;
  private subscription: Subscription = new Subscription();
  private previousOtpCode = '';
  // SVG data URL used as default center image (white circle on black outline)
  centerImageUrl: string = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="white" stroke="black" stroke-width="2"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="20" font-family="Arial" fill="black">QR</text></svg>';

  constructor(
    private frontendQrGeneratorService: FrontendQrGeneratorService
  ) {}

  ngOnInit(): void {
    // Subscribe to frontend QR data changes
    this.subscription.add(
      this.frontendQrGeneratorService.currentQrData$.subscribe(qrData => {
        // Check if OTP code changed
        if (qrData && this.previousOtpCode && this.previousOtpCode !== qrData.otpCode) {
          this.otpCodeChanged = true;
          setTimeout(() => this.otpCodeChanged = false, 2000); // Flash for 2 seconds
        }
        
        this.currentQrData = qrData;
        if (qrData) {
          this.previousOtpCode = qrData.otpCode;
        }
      })
    );
  }



  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  async refreshQrCode(): Promise<void> {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      await this.frontendQrGeneratorService.refreshQrCode();
      this.isLoading = false;
      this.successMessage = 'QR code refreshed with new secret!';
      setTimeout(() => this.successMessage = '', 2000);
    } catch (error) {
      this.isLoading = false;
      this.errorMessage = 'Error refreshing QR code: ' + (error as Error).message;
      console.error('Refresh QR code error:', error);
    }
  }



  async restartQrGeneration(): Promise<void> {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      await this.frontendQrGeneratorService.refreshQrCode();
      this.isLoading = false;
      this.successMessage = 'QR generation restarted successfully!';
      setTimeout(() => this.successMessage = '', 2000);
    } catch (error) {
      this.isLoading = false;
      this.errorMessage = 'Error restarting QR generation: ' + (error as Error).message;
      console.error('Restart QR generation error:', error);
    }
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  formatDateTime(dateTime: Date): string {
    return dateTime.toLocaleString();
  }

  getProgressPercentage(): number {
    if (!this.currentQrData) return 0;
    return (this.currentQrData.timeRemaining / 30) * 100;
  }

  getSampleUrl(): string {
    if (!this.currentQrData) return '';
    return this.currentQrData.qrCodeUrl;
  }

  async copyUrlToClipboard(): Promise<void> {
    if (!this.currentQrData) return;
    
    const url = this.getSampleUrl();
    
    try {
      await navigator.clipboard.writeText(url);
      this.successMessage = 'URL copied to clipboard!';
      setTimeout(() => this.successMessage = '', 2000);
    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = url;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        this.successMessage = 'URL copied to clipboard!';
        setTimeout(() => this.successMessage = '', 2000);
      } catch (fallbackError) {
        this.errorMessage = 'Failed to copy URL to clipboard';
        setTimeout(() => this.errorMessage = '', 3000);
      }
      document.body.removeChild(textArea);
    }
  }
}
