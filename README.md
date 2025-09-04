# Dynamic QR Code Generator

A full-stack application that generates dynamic QR codes with Time-based One-Time Password (TOTP) authentication using GoogleAuth library.

## Features

- **Frontend (Angular 20.2.3)**: Generates QR codes independently with auto-refresh every 30 seconds
- **Backend (Spring Boot 3.2.0)**: Verifies OTP codes using GoogleAuth library
- **Real-time Updates**: QR code and OTP code update automatically
- **Copy Functionality**: Copy backend verification URL to clipboard
- **Modern UI**: Bootstrap 5 with responsive design

## Architecture

- **Frontend**: Angular with `ng-qrcode` library for QR generation
- **Backend**: Spring Boot with `com.warrenstrange:googleauth` for TOTP verification
- **Communication**: REST API between frontend and backend

## Tech Stack

### Frontend
- Angular 20.2.3
- Node.js 20.19.4
- Bootstrap 5.3.0
- ng-qrcode
- otpauth (TOTP generation)
- RxJS (reactive programming)

### Backend
- Java 21
- Spring Boot 3.2.0
- Maven
- GoogleAuth library (com.warrenstrange:googleauth)
- H2 Database (in-memory)
- Spring Security

## Getting Started

### Prerequisites
- Java 21+
- Node.js 20.19.4+
- Maven 3.6+

### Backend Setup
```bash
# Navigate to project root
cd "dynamic QR code"

# Run Spring Boot application
mvn spring-boot:run
```

Backend will be available at: http://localhost:8080

### Frontend Setup
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run start
```

Frontend will be available at: http://localhost:4200

## API Endpoints

- `GET /api/otp/verify-qr?otp={code}` - Verify OTP code
- `GET /api/otp/secret` - Get secret key configuration
- `GET /api/qr/health` - Health check

## Configuration

### Backend Configuration (`application.yml`)
```yaml
qr:
  otp:
    account-name: "user@example.com"
    issuer: "Dynamic QR Code App"
    secret-key: "JBSWY3DPEHPK3PXP"
```

### Frontend Configuration (`app-config.ts`)
```typescript
export const APP_CONFIG = {
  accountName: 'user@example.com',
  issuer: 'Dynamic QR Code App'
};
```

## How It Works

1. **Frontend** generates QR codes with backend verification URLs
2. **QR Code** contains: `http://localhost:8080/api/otp/verify-qr?otp={current_otp}`
3. **OTP Code** updates every 30 seconds using TOTP algorithm
4. **Backend** verifies OTP codes using GoogleAuth library
5. **Copy Button** allows copying the current verification URL

## Development

### Project Structure
```
dynamic-qr-code/
├── src/main/java/com/example/dynamicqrcode/
│   ├── controller/          # REST controllers
│   ├── service/            # Business logic
│   ├── util/               # Utility classes
│   └── dto/                # Data Transfer Objects
├── frontend/
│   ├── src/app/
│   │   ├── components/     # Angular components
│   │   ├── services/       # Angular services
│   │   └── models/         # TypeScript models
│   └── package.json
└── pom.xml                 # Maven configuration
```

## License

This project is licensed under the MIT License.