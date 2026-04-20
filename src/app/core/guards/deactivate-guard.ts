import { CanDeactivateFn } from '@angular/router';
import { AddJob } from '../../features/jobs/components/add-job/add-job';

export const deactivateGuard: CanDeactivateFn<AddJob> = (component) => {
  return component.canDeactive();
};
