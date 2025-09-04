import { Routes } from '@angular/router';
import { QrCodeGeneratorComponent } from './components/qr-code-generator/qr-code-generator.component';

export const routes: Routes = [
  { path: '', component: QrCodeGeneratorComponent },
  { path: '**', redirectTo: '' }
];
