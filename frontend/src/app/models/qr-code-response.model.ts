export interface QrCodeResponse {
  sessionId: string;
  qrCodeBase64: string;
  otpCode: string;
  timeRemaining: number;
  lastRefreshed: string;
  success: boolean;
  message: string;
}

export interface CreateSessionRequest {
  accountName: string;
  issuer: string;
}
