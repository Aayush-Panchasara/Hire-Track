import { ChangeDetectorRef, Component, inject, OnInit, signal } from '@angular/core';
import { MessageService } from '../../services/message-service';

@Component({
  selector: 'app-toast',
  imports: [],
  templateUrl: './toast.html',
  styleUrl: './toast.css',
})
export class Toast implements OnInit {
  message = signal<string | null>(null);
  isVisible = signal<boolean>(false);
  type = signal<'success' | 'error' | 'info'>('success');
  private messageService = inject(MessageService);
  private timeoutId!: number;

  ngOnInit(): void {
    this.messageService.message$.subscribe((msg) => {
      if (!msg) {
        return;
      }

      this.isVisible.set(true);
      this.message.set(msg?.message!);
      this.type.set(msg?.type!);

      if (this.timeoutId) {
        clearTimeout(this.timeoutId);
      }

      this.timeoutId = setTimeout(() => {
        // console.log('Hiding message');

        this.isVisible.set(false);
        this.message.set(null);
      }, 3000);
    });
  }
}
