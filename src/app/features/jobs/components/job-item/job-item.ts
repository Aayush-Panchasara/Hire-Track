import { Component, inject, input, output } from '@angular/core';
import { Job } from '../../models/Job';
import { Router } from '@angular/router';
import { NgClass } from '@angular/common';
import { StatusColor } from '../../../../shared/directives/status-color';
import { RelativeDatePipe } from '../../../../shared/pipes/relative-date-pipe';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialog } from '../../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-job-item',
  imports: [StatusColor, NgClass, RelativeDatePipe],
  templateUrl: './job-item.html',
  styleUrl: './job-item.css',
})
export class JobItem {
  job = input<Job>();
  private dialog = inject(MatDialog);
  deleteJobEvent = output<string | undefined>();
  private router = inject(Router);

  getJobDetail(id: string | undefined) {
    this.router.navigate([`/jobs/${id}`]);
  }

  deleteJob(id: string | undefined) {
    const dialog = this.dialog.open(ConfirmDialog);

    dialog.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.deleteJobEvent.emit(id);
      }
    });
  }
}
