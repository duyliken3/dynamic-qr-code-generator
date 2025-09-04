import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SecretKeyResponse {
  secretKey: string;
  accountName: string;
  issuer: string;
}

@Injectable({
  providedIn: 'root'
})
export class BackendApiService {
  private readonly baseUrl = 'http://localhost:8080/api/otp';

  constructor(private http: HttpClient) {}

  /**
   * Get secret key and configuration from backend
   */
  getSecretKey(): Observable<SecretKeyResponse> {
    return this.http.get<SecretKeyResponse>(`${this.baseUrl}/secret`);
  }

  /**
   * Verify OTP code via GET request
   */
  verifyOtpCode(otp: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/verify-qr?otp=${otp}`);
  }
}
