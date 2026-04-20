import { Routes } from '@angular/router';
import { Dashboard } from './features/dashboard/components/dashboard/dashboard';
import { authGuard } from './core/guards/auth-guard';
import { Login } from './features/auth/components/login/login';
import { Signup } from './features/auth/components/signup/signup';
import { JobDetail } from './features/jobs/components/job-detail/job-detail';
import { AddJob } from './features/jobs/components/add-job/add-job';
import { deactivateGuard } from './core/guards/deactivate-guard';
import { jobsResolver } from './core/guards/jobs-resolver';
import { jobResolver } from './core/guards/job-resolver';
import { NotFound } from './shared/components/not-found/not-found';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [authGuard],
    resolve: { jobs: jobsResolver },
  },
  {
    path: 'login',
    component: Login,
  },
  {
    path: 'signup',
    component: Signup,
  },
  {
    path: 'jobs/:id',
    component: JobDetail,
    canActivate: [authGuard],
    resolve: { job: jobResolver },
  },
  {
    path: 'add',
    component: AddJob,
    canActivate: [authGuard],
    canDeactivate: [deactivateGuard],
  },
  {
    path: 'not-found',
    component: NotFound,
  },
  {
    path: '**',
    redirectTo: 'not-found',
    pathMatch: 'full',
  },
];
