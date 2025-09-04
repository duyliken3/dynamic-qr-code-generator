import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, interval, Subscription } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { QrCodeResponse, CreateSessionRequest } from '../models/qr-code-response.model';

@Injectable({
  providedIn: 'root'
})
export class QrCodeService {
  private readonly API_BASE_URL = 'http://localhost:8080/api/qr';
  private currentSessionSubject = new BehaviorSubject<QrCodeResponse | null>(null);
  private refreshSubscription: Subscription | null = null;
  private timerSubscription: Subscription | null = null;

  public currentSession$ = this.currentSessionSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Create a new QR code session
   */
  createSession(request: CreateSessionRequest): Observable<QrCodeResponse> {
    return this.http.post<QrCodeResponse>(`${this.API_BASE_URL}/session`, request)
      .pipe(
        map(response => {
          if (response.success) {
            // Calculate precise time remaining based on backend response
            const preciseTimeRemaining = this.calculateTimeRemaining(response.lastRefreshed);
            const updatedResponse = { ...response, timeRemaining: preciseTimeRemaining };
            this.currentSessionSubject.next(updatedResponse);
            this.startAutoRefresh(response.sessionId);
            this.resetTimer(); // Reset timer to precise time remaining
          }
          return response;
        }),
        catchError(error => {
          console.error('Error creating session:', error);
          throw error;
        })
      );
  }

  /**
   * Refresh QR code for current session
   */
  refreshQrCode(sessionId: string): Observable<QrCodeResponse> {
    return this.http.post<QrCodeResponse>(`${this.API_BASE_URL}/session/${sessionId}/refresh`, {})
      .pipe(
        map(response => {
          if (response.success) {
            // Calculate precise time remaining based on backend response
            const preciseTimeRemaining = this.calculateTimeRemaining(response.lastRefreshed);
            const updatedResponse = { ...response, timeRemaining: preciseTimeRemaining };
            this.currentSessionSubject.next(updatedResponse);
            this.resetTimer(); // Reset timer to precise time remaining
          }
          return response;
        }),
        catchError(error => {
          console.error('Error refreshing QR code:', error);
          throw error;
        })
      );
  }

  /**
   * Get current QR code for session
   */
  getCurrentQrCode(sessionId: string): Observable<QrCodeResponse> {
    return this.http.get<QrCodeResponse>(`${this.API_BASE_URL}/session/${sessionId}`)
      .pipe(
        map(response => {
          if (response.success) {
            this.currentSessionSubject.next(response);
          }
          return response;
        }),
        catchError(error => {
          console.error('Error getting current QR code:', error);
          throw error;
        })
      );
  }

  /**
   * Deactivate current session
   */
  deactivateSession(sessionId: string): Observable<QrCodeResponse> {
    return this.http.delete<QrCodeResponse>(`${this.API_BASE_URL}/session/${sessionId}`)
      .pipe(
        map(response => {
          if (response.success) {
            this.stopAutoRefresh();
            this.stopTimer();
            this.currentSessionSubject.next(null);
          }
          return response;
        }),
        catchError(error => {
          console.error('Error deactivating session:', error);
          throw error;
        })
      );
  }

  /**
   * Health check
   */
  healthCheck(): Observable<string> {
    return this.http.get(`${this.API_BASE_URL}/health`, { responseType: 'text' });
  }

  /**
   * Start automatic refresh every 30 seconds
   */
  private startAutoRefresh(sessionId: string): void {
    this.stopAutoRefresh(); // Stop any existing refresh
    
    this.refreshSubscription = interval(30000).subscribe(() => {
      this.refreshQrCode(sessionId).subscribe({
        next: (response) => {
          console.log('Auto-refreshed QR code at:', new Date().toLocaleTimeString());
          // Update the current session with the new response
          this.currentSessionSubject.next(response);
          // Reset timer to 30 seconds when backend refreshes
          this.resetTimer();
        },
        error: (error) => {
          console.error('Auto-refresh failed:', error);
          // If refresh fails, try to restart the session
          this.restartSession();
        }
      });
    });
  }



  /**
   * Restart session with fixed values
   */
  private restartSession(): void {
    const fixedRequest: CreateSessionRequest = {
      accountName: 'user@example.com',
      issuer: 'DynamicQRApp'
    };
    
    this.createSession(fixedRequest).subscribe({
      next: (response) => {
        console.log('Session restarted successfully');
      },
      error: (error) => {
        console.error('Failed to restart session:', error);
      }
    });
  }

  /**
   * Stop automatic refresh
   */
  private stopAutoRefresh(): void {
    if (this.refreshSubscription) {
      this.refreshSubscription.unsubscribe();
      this.refreshSubscription = null;
    }
  }

  /**
   * Start timer for countdown display
   */
  private startTimer(): void {
    this.stopTimer(); // Stop any existing timer
    
    this.timerSubscription = interval(1000).subscribe(() => {
      const currentSession = this.currentSessionSubject.value;
      if (currentSession && currentSession.timeRemaining > 0) {
        const updatedSession = { ...currentSession, timeRemaining: currentSession.timeRemaining - 1 };
        this.currentSessionSubject.next(updatedSession);
      }
    });
  }

  /**
   * Reset timer to precise time remaining (called when backend refreshes)
   */
  private resetTimer(): void {
    const currentSession = this.currentSessionSubject.value;
    if (currentSession) {
      const preciseTimeRemaining = this.calculateTimeRemaining(currentSession.lastRefreshed);
      const updatedSession = { ...currentSession, timeRemaining: preciseTimeRemaining };
      this.currentSessionSubject.next(updatedSession);
      // Start the timer if it's not already running
      if (!this.timerSubscription) {
        this.startTimer();
      }
    }
  }

  /**
   * Calculate precise time remaining based on last refresh time
   */
  private calculateTimeRemaining(lastRefreshed: string): number {
    const lastRefreshTime = new Date(lastRefreshed).getTime();
    const currentTime = new Date().getTime();
    const elapsedSeconds = Math.floor((currentTime - lastRefreshTime) / 1000);
    const remainingSeconds = Math.max(0, 30 - (elapsedSeconds % 30));
    return remainingSeconds;
  }

  /**
   * Stop timer
   */
  private stopTimer(): void {
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
      this.timerSubscription = null;
    }
  }

  /**
   * Get current session
   */
  getCurrentSession(): QrCodeResponse | null {
    return this.currentSessionSubject.value;
  }

  /**
   * Restart session with fixed values (public method)
   */
  restartSessionWithFixedValues(): Observable<QrCodeResponse> {
    const fixedRequest: CreateSessionRequest = {
      accountName: 'user@example.com',
      issuer: 'DynamicQRApp'
    };
    
    return this.createSession(fixedRequest);
  }

  /**
   * Cleanup on service destroy
   */
  ngOnDestroy(): void {
    this.stopAutoRefresh();
    this.stopTimer();
  }
}
