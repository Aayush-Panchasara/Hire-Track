import { AbstractControl, ValidationErrors } from '@angular/forms';

export function appliedDateValidator(control: AbstractControl): ValidationErrors | null {
  if(!control.value) return null

  const inputDate = new Date(control.value)
  const currentDate = new Date()

  currentDate.setHours(0, 0, 0, 0);
  inputDate.setHours(0, 0, 0, 0);

  return inputDate <= currentDate ? null : { invalidAppliedDate: true };
}
