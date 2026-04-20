import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-confirm-dialog',
  imports: [],
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.css',
})
export class ConfirmDialog {
  constructor(private ref: MatDialogRef<ConfirmDialog>) {}

  cancel() {
    this.ref.close(false);
  }
  confirm() {
    this.ref.close(true);
  }
}
