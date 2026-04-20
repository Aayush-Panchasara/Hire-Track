import { ResolveFn } from '@angular/router';
import { Job } from '../../features/jobs/models/Job';
import { inject } from '@angular/core';
import { JobService } from '../../features/jobs/services/job-service';

export const jobResolver: ResolveFn<Job | null> = (route, state) => {
  const jobService = inject(JobService);

  const jobId = route.paramMap.get('id');

  const job = jobService.getJobById(jobId!);

  return job ?? null
};
