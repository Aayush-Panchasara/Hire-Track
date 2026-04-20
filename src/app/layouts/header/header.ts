import { Component, inject } from '@angular/core';
import { AuthService } from '../../features/auth/services/auth-service';
import { Router } from '@angular/router';
import { MessageService } from '../../shared/services/message-service';

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  private router = inject(Router);
  private messageService = inject(MessageService)
  private authService = inject(AuthService);
  logout() {
    this.authService.logout();
    this.messageService.showSuccess("Logged out successfully")
    this.router.navigate(['/login']);
  }
}
