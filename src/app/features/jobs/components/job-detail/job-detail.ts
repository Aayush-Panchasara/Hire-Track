import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Job } from '../../models/Job';
import { DatePipe, NgClass } from '@angular/common';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-job-detail',
  imports: [DatePipe,NgClass],
  templateUrl: './job-detail.html',
  styleUrl: './job-detail.css',
})
export class JobDetail implements OnInit,OnDestroy {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  job = signal<Job | null>(null);
  private jobSubscription! :Subscription

  back() {
    this.router.navigate(['/dashboard']);
  }

  ngOnInit(): void {
    this.jobSubscription = this.route.data.subscribe((data) => {
      console.log(data);
 

      this.job.set(data['job']);
    });
  }

  ngOnDestroy(): void {
    if(this.jobSubscription){
      this.jobSubscription.unsubscribe()
    }
  }
}
