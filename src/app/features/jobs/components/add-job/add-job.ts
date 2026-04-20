import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { JobService } from '../../services/job-service';
import { Router } from '@angular/router';
import { JobDto, Status } from '../../models/Job';
import { MessageService } from '../../../../shared/services/message-service';
import { appliedDateValidator } from '../../validators/appliedDate.validator';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { ConfirmDialog } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-add-job',
  imports: [ReactiveFormsModule],
  templateUrl: './add-job.html',
  styleUrl: './add-job.css',
})
export class AddJob implements OnInit {
  private jobService = inject(JobService);
  private router = inject(Router);
  private messageService = inject(MessageService);
  isSaved = signal<boolean>(false)
  private dialog = inject(MatDialog)
  private destroyRef = inject(DestroyRef);
  loading = signal<boolean>(false);
  
  addJobForm!: FormGroup;

  ngOnInit(): void {
    this.initializeFrom();
  }

  initializeFrom() {
    this.addJobForm = new FormGroup({
      companyName: new FormControl('', [Validators.required]),
      role: new FormControl('', [Validators.required]),
      status: new FormControl('', [Validators.required]),
      dateOfApplied: new FormControl('', [appliedDateValidator]),
      jobUrl: new FormControl(
        '',[
          Validators.pattern(
            /^(https?:\/\/)?(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/,
          )
        ],
      ),
      notes: new FormControl(''),
    });
  }

  onSubmit() {
    this.loading.set(true);
    const newJob: JobDto = {
      companyName: this.addJobForm.value?.['companyName'],
      role: this.addJobForm.value?.['role'],
      status: this.addJobForm.get('status')?.value,
      dateOfApplied: this.addJobForm.value?.['dateOfApplied'],
      jobUrl: this.addJobForm.value?.['jobUrl'],
      notes: this.addJobForm.value?.['notes'],
      createdAt: new Date(Date.now()),
    };
    if(newJob.companyName === ''){
      this.messageService.showError('Company Name is required')
      this.loading.set(false);
      return;
    }
    if(newJob.role === ''){
      this.messageService.showError('Role is required')
      this.loading.set(false);
      return;
    }
    if(newJob.status === '' as Status){
      this.messageService.showError('Status is required')
      this.loading.set(false);

      return;
    }
    if(newJob.status !== 'wishlist' as Status && !newJob.dateOfApplied){
      this.messageService.showError('Applied date is required')
      this.loading.set(false);

      return;
    }
    this.jobService.addJob(newJob).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (res) => {
        // console.log(res);
        this.isSaved.set(true)
        this.messageService.showSuccess('Job added successfully');
        this.router.navigate(['/dashboard']);
        this.loading.set(false);
      },
      error: (err) => {
        this.messageService.showError(err.error.msg || 'Failed to add job try again later');
        this.loading.set(false);
      },
    });
  }

  back() {
    this.router.navigate(['/dashboard']);
  }

  canDeactive() : Observable<boolean> | boolean{
    if(this.isSaved()){
      return true
    }
    if(this.addJobForm.pristine){
      return true
    }

    const dialog = this.dialog.open(ConfirmDialog)

    return dialog.afterClosed()
  }
}
