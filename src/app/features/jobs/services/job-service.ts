import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ApiJob, ApiJobDto, Job, JobDto, Status } from '../models/Job';
import { environment } from '../../../../environments/environment';
import { map } from 'rxjs';
import { AuthService } from '../../auth/services/auth-service';

@Injectable({
  providedIn: 'root',
})
export class JobService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private baseUrl = `${environment.SUPABASEURL}/rest/v1/jobs`;

  /**
   * Add a new job with user_id for RLS policy compliance
   * RLS Policy: Users can only insert their own jobs (auth.uid() = user_id)
   */
  addJob(job: JobDto) {
    const apiJob = this.apiMapper(job);
    const userId = this.authService.getUserId();

    if (!userId) {
      throw new Error('User must be authenticated to add a job');
    }

    // Include user_id for RLS policy
    return this.http.post(`${this.baseUrl}`, { ...apiJob, user_id: userId });
  }

  /**
   * Get all jobs for the authenticated user
   * RLS Policy: Users can only view their own jobs (auth.uid() = user_id)
   * The RLS policy on the server will filter results automatically
   */
  getAllJobs() {
    const userId = this.authService.getUserId();

    if (!userId) {
      throw new Error('User must be authenticated to view jobs');
    }

    // Filter by user_id for this user (RLS will enforce this server-side)
    return this.http
      .get<ApiJob[]>(`${this.baseUrl}?user_id=eq.${userId}&select=*`)
      .pipe(map((res) => res.map(this.jobMapper)));
  }

  /**
   * Get a specific job by ID
   * RLS Policy: Users can only view their own jobs
   */
  getJobById(id: string) {
    const userId = this.authService.getUserId();

    if (!userId) {
      throw new Error('User must be authenticated to view jobs');
    }

    return this.http
      .get<ApiJob[] | null>(`${this.baseUrl}?id=eq.${id}&user_id=eq.${userId}`)
      .pipe(map((res) => (res?.length !== 0 ? this.jobMapper(res![0]) : null)));
  }

  /**
   * Filter jobs by search term
   * RLS Policy: Users can only view their own jobs
   */
  filterJob(search: string) {
    const userId = this.authService.getUserId();

    if (!userId) {
      throw new Error('User must be authenticated to search jobs');
    }

    return this.http
      .get<
        ApiJob[]
      >(`${this.baseUrl}?user_id=eq.${userId}&or=(company_name.ilike.*${search}*,role.ilike.*${search}*)`)
      .pipe(map((res) => res.map(this.jobMapper)));
  }

  /**
   * Update a job with RLS policy compliance
   * RLS Policy: Users can only update their own jobs (auth.uid() = user_id)
   */
  updateJob(id: string, job: JobDto) {
    const apiJob = this.apiMapper(job);
    const userId = this.authService.getUserId();

    if (!userId) {
      throw new Error('User must be authenticated to update a job');
    }

    // Include user_id to satisfy RLS policy WHERE clause
    return this.http.patch(`${this.baseUrl}?id=eq.${id}&user_id=eq.${userId}`, {
      ...apiJob,
      user_id: userId,
    });
  }

  /**
   * Delete a job with RLS policy compliance
   * RLS Policy: Users can only delete their own jobs (auth.uid() = user_id)
   */
  deleteJob(id: string) {
    const userId = this.authService.getUserId();

    if (!userId) {
      throw new Error('User must be authenticated to delete a job');
    }

    // Include user_id to satisfy RLS policy WHERE clause
    return this.http.delete(`${this.baseUrl}?id=eq.${id}&user_id=eq.${userId}`);
  }

  jobMapper(apiJob: ApiJob): Job {
    return {
      id: apiJob.id,
      companyName: apiJob.company_name,
      role: apiJob.role,
      status: apiJob.status as Status,
      dateOfApplied: apiJob.date_of_applied ? new Date(apiJob.date_of_applied) : undefined,
      jobUrl: apiJob.job_url,
      notes: apiJob.notes,
      createdAt: new Date(apiJob.created_at),
    };
  }

  apiMapper(job: JobDto): ApiJobDto {
    return {
      company_name: job.companyName,
      role: job.role,
      status: job.status as string,
      date_of_applied: job.dateOfApplied ? new Date(job.dateOfApplied).toISOString() : null,
      job_url: job.jobUrl,
      notes: job.notes,
      created_at: new Date(job.createdAt).toISOString(),
      user_id: '', // Will be set in addJob and updateJob methods
    };
  }
}
