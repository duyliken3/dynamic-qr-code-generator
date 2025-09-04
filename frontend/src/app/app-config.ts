// Centralized app configuration for frontend defaults
export interface AppConfig {
  accountName: string;
  issuer: string;
}

export const APP_CONFIG: AppConfig = {
  accountName: 'user@example.com',
  issuer: 'DynamicQRApp'
};


