import { Injectable } from '@angular/core';
import { BehaviorSubject, interval, Subscription } from 'rxjs';
import { TOTP, Secret } from 'otpauth';
import { BackendApiService } from './backend-api.service';
import { APP_CONFIG } from '../app-config';

export interface QrCodeData {
  qrCodeUrl: string;
  otpCode: string;
  timeRemaining: number;
  lastRefreshed: Date;
  secret: string;
  accountName: string;
  issuer: string;
}

@Injectable({
  providedIn: 'root'
})
export class FrontendQrGeneratorService {
  private currentQrDataSubject = new BehaviorSubject<QrCodeData | null>(null);
  private timerSubscription: Subscription | null = null;
  private totp: TOTP | null = null;
  private secret: string = '';

  public currentQrData$ = this.currentQrDataSubject.asObservable();

  constructor(private backendApiService: BackendApiService) {
    // Initialize by fetching secret from backend
    this.initializeFromBackend();
  }

  /**
   * Initialize QR code generation by fetching secret from backend
   */
  private initializeFromBackend(): void {
    this.backendApiService.getSecretKey().subscribe({
      next: (response) => {
        this.initializeQrGeneration(response.accountName, response.issuer, response.secretKey);
      },
      error: (error) => {
        console.error('Failed to fetch secret from backend, using fallback:', error);
        // Fallback to configured values if backend is not available
        this.initializeQrGeneration(APP_CONFIG.accountName, APP_CONFIG.issuer, 'JBSWY3DPEHPK3PXP');
      }
    });
  }

  private initializeQrGeneration(accountName: string, issuer: string, secretKey: string): void {
    // Use the provided secret key
    this.secret = secretKey;
    
    // Create TOTP instance
    this.totp = new TOTP({
      issuer: issuer,
      label: accountName,
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
      secret: this.secret
    });

    // Generate initial QR code
    this.generateQrCode(accountName, issuer);
    
    // Start auto-refresh timer
    this.startAutoRefresh();
  }

  /**
   * Generate QR code data with current OTP
   */
  private generateQrCode(accountName: string, issuer: string): void {
    if (!this.totp) return;

    try {
      // Generate current OTP code
      const otpCode = this.totp.generate();
      
      // Create backend verification link with only OTP code as query parameter
      const backendUrl = `http://localhost:8080/api/otp/verify-qr?otp=${otpCode}`;

      // Calculate time remaining until next refresh
      const now = new Date();
      const timeRemaining = 30 - (now.getSeconds() % 30);

      // Update current QR data
      const qrData: QrCodeData = {
        qrCodeUrl: backendUrl,
        otpCode,
        timeRemaining,
        lastRefreshed: now,
        secret: this.secret,
        accountName,
        issuer
      };

      this.currentQrDataSubject.next(qrData);
    } catch (error) {
      console.error('Error generating QR code data:', error);
    }
  }



  /**
   * Start auto-refresh every 30 seconds
   */
  private startAutoRefresh(): void {
    this.stopAutoRefresh();
    
    this.timerSubscription = interval(1000).subscribe(() => {
      const currentData = this.currentQrDataSubject.value;
      if (currentData) {
        // Update time remaining
        const now = new Date();
        const timeRemaining = 30 - (now.getSeconds() % 30);
        
        // Generate new OTP code
        if (this.totp) {
          const newOtpCode = this.totp.generate();
          
          // Create new backend verification URL with updated OTP code
          const newBackendUrl = `http://localhost:8080/api/otp/verify-qr?otp=${newOtpCode}`;
          
          // Update data with new OTP, URL, and time
          const updatedData: QrCodeData = {
            ...currentData,
            qrCodeUrl: newBackendUrl,
            otpCode: newOtpCode,
            timeRemaining,
            lastRefreshed: now
          };
          
          this.currentQrDataSubject.next(updatedData);
        }
      }
    });
  }

  /**
   * Stop auto-refresh
   */
  private stopAutoRefresh(): void {
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
      this.timerSubscription = null;
    }
  }

  /**
   * Get current QR data
   */
  getCurrentQrData(): QrCodeData | null {
    return this.currentQrDataSubject.value;
  }

  /**
   * Manually refresh QR code with new secret
   */
  async refreshQrCode(): Promise<void> {
    const currentData = this.currentQrDataSubject.value;
    if (currentData) {
      // Fetch new secret from backend
      this.backendApiService.getSecretKey().subscribe({
        next: (response) => {
          // Create new TOTP instance with new secret from backend
          this.totp = new TOTP({
            algorithm: 'SHA1',
            digits: 6,
            period: 30,
            secret: response.secretKey,
            label: response.accountName,
            issuer: response.issuer,
          });
          
          // Update secret
          this.secret = response.secretKey;
          
          // Generate new QR code
          this.generateQrCode(response.accountName, response.issuer);
          
          console.log('QR code refreshed with new secret from backend at:', new Date().toLocaleTimeString());
        },
        error: (error) => {
          console.error('Failed to fetch new secret from backend:', error);
          // Fallback to generating new secret locally
          const newSecret = new Secret();
          
          this.totp = new TOTP({
            algorithm: 'SHA1',
            digits: 6,
            period: 30,
            secret: newSecret,
            label: currentData.accountName,
            issuer: currentData.issuer,
          });
          
          this.secret = newSecret.base32;
          this.generateQrCode(currentData.accountName, currentData.issuer);
          
          console.log('QR code refreshed with locally generated secret at:', new Date().toLocaleTimeString());
        }
      });
    }
  }

  /**
   * Verify OTP code (for testing purposes)
   */
  verifyOtpCode(otpCode: string): boolean {
    if (!this.totp) return false;
    
    try {
      const delta = this.totp.validate({ token: otpCode, window: 1 });
      return delta !== null;
    } catch (error) {
      console.error('Error verifying OTP code:', error);
      return false;
    }
  }

  /**
   * Get current OTP code
   */
  getCurrentOtpCode(): string {
    if (!this.totp) return '';
    return this.totp.generate();
  }



  /**
   * Cleanup on service destroy
   */
  ngOnDestroy(): void {
    this.stopAutoRefresh();
  }
}
