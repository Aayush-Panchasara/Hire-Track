import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ApiResponse {
  type: 'success' | 'error' | 'info';
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class MessageService {
  private messageSubject = new BehaviorSubject<ApiResponse | null>(null);

  message$ = this.messageSubject.asObservable();

  showSuccess(message: string) {
    this.messageSubject.next({ message: message, type: 'success' });
  }

  showError(message: string) {
    this.messageSubject.next({ message: message, type: 'error' });
  }

  showInfo(message: string) {
    this.messageSubject.next({ message: message, type: 'info' });
  }
}
