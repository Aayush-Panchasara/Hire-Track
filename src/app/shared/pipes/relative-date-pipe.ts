import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'relativeDate',
})
export class RelativeDatePipe implements PipeTransform {
  transform(value: Date | undefined): string {
      if(!value) return ``;
      const present = new Date();
      const past = new Date(value);
      const timeDifference = present.getTime() - past.getTime();
      const daysDifference = Math.floor((timeDifference /( 1000 * 60 * 60 * 24)));

      if (daysDifference === 0) return "Today";
      if (daysDifference === 1) return "Yesterday";
      if (daysDifference < 7) return  `${daysDifference} days ago.`;

      const weeks = Math.floor(daysDifference / 7);
      if (weeks < 4) return `${weeks} week's ago`;

      const months = Math.floor(daysDifference / 30);
      return `${months} month(s) ago`;
    }
}
