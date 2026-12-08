import { Pipe, PipeTransform } from '@angular/core';

/** Rupees with Indian digit grouping: 242456 -> ₹2,42,456. Missing values show a dash. */
@Pipe({ name: 'inr', standalone: true })
export class InrPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return value == null ? '—' : '₹' + Math.round(value).toLocaleString('en-IN');
  }
}
