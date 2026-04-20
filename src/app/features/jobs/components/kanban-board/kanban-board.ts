import { Component, computed, DestroyRef, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Job, Status } from '../../models/Job';
import { JobItem } from '../job-item/job-item';
import { JobService } from '../../services/job-service';
import { StatsBar } from '../stats-bar/stats-bar';
import { MessageService } from '../../../../shared/services/message-service';
import { Subscription } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-kanban-board',
  imports: [JobItem, StatsBar],
  templateUrl: './kanban-board.html',
  styleUrl: './kanban-board.css',
})
export class KanbanBoard implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private jobServie = inject(JobService);
  private messageService = inject(MessageService);
  private jobSubscription!: Subscription;
  private destroyRef = inject(DestroyRef);

  jobs = signal<Job[]>([]);

  wishListJobs = computed(() => {
    return this.jobs().filter((job) => job.status === 'wishlist');
  });
  appliedJobs = computed(() => {
    return this.jobs().filter((job) => job.status === 'applied');
  });
  interviewJobs = computed(() => {
    return this.jobs().filter((job) => job.status === 'interview');
  });
  offerJobs = computed(() => {
    return this.jobs().filter((job) => job.status === 'offer');
  });

  currentJobId = signal<string | null>(null);

  ngOnInit(): void {
    this.jobSubscription = this.route.data.subscribe((data) => {
      // console.log(data);

      this.jobs.set(data['jobs']);
    });
  }

  deleteJob(id: string | undefined) {
    this.jobServie
      .deleteJob(id!)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          // console.log('Delete Job', res);
          this.messageService.showSuccess('Job deleted successfully');
          this.jobs.update((jobs) => jobs.filter((job) => job.id !== id));
        },
        error: (err) => {
          this.messageService.showError("Failed to delete job");
          // console.log('delete job error', err);
        },
      });
  }
  onDragStart(job: Job) {
    this.currentJobId.set(job.id);
  }

  onDrop(event: Event, status: string) {
    event.preventDefault();

    const job = this.jobs().find((job) => job.id === this.currentJobId());

    if (job) {

      this.jobServie.updateJob(job.id, { ...job, status: status as Status }).subscribe({
        next: (res) => {
          // console.log('updated', res);
          this.messageService.showSuccess('Job status updated successfully');
          this.jobs.update((jobs) => jobs.map((j) => (j.id === job.id ? { ...job, status: status as Status } : j)));
        },
        error: (err) => {
          // console.log('update error', err);
          this.messageService.showError("Failed to update job status");
        },
      });
    }

    this.currentJobId.set(null);
  }

  onDragOver(event: Event) {
    event.preventDefault();
  }

  ngOnDestroy(): void {
    if (this.jobSubscription) {
      this.jobSubscription.unsubscribe();
    }
  }
}
