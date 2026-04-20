import { Component, computed, input } from '@angular/core';
import { Job } from '../../models/Job';

@Component({
  selector: 'app-stats-bar',
  imports: [],
  templateUrl: './stats-bar.html',
  styleUrl: './stats-bar.css',
})
export class StatsBar {
  jobs = input<Job[]>();

  wishListJobs = computed(() => {
    return this.jobs()?.filter((job) => job.status === 'wishlist').length;
  });
  appliedJobs = computed(() => {
    return this.jobs()?.filter((job) => job.status === 'applied').length;
  });
  interviewJobs = computed(() => {
    return this.jobs()?.filter((job) => job.status === 'interview').length;
  });
  offerJobs = computed(() => {
    return this.jobs()?.filter((job) => job.status === 'offer').length;
  });
}
