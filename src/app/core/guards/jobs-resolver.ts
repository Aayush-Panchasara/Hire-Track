import { ResolveFn } from '@angular/router';
import { Job } from '../../features/jobs/models/Job';
import { inject } from '@angular/core';
import { JobService } from '../../features/jobs/services/job-service';

export const jobsResolver: ResolveFn<Job[]> = (route, state) => {
  const jobService = inject(JobService);

  const jobs = jobService.getAllJobs();

  return jobs;
};
