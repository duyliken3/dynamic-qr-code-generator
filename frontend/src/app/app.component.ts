import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { QrCodeService } from './services/qr-code.service';
import { QrCodeResponse } from './models/qr-code-response.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  template: `
    <div class="header">
      <div class="container">
        <h1 class="text-center">
          <i class="fas fa-qrcode me-2"></i>
          Dynamic QR Code Generator
        </h1>
      </div>
    </div>
    
    <div class="container">
      <router-outlet></router-outlet>
    </div>
  `,
  styles: []
})
export class AppComponent implements OnInit, OnDestroy {
  private subscription: Subscription = new Subscription();

  constructor(private qrCodeService: QrCodeService) {}

  ngOnInit(): void {
    // Check service health on app start
    this.subscription.add(
      this.qrCodeService.healthCheck().subscribe({
        next: (response) => console.log('Service health:', response),
        error: (error) => console.error('Service health check failed:', error)
      })
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
