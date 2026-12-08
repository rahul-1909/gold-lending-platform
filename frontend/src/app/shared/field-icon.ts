import { Component, Input } from '@angular/core';

/** Line icons used inside the sign-in and sign-up fields. */
@Component({
  selector: 'app-field-icon',
  standalone: true,
  styles: ':host { display: contents; }',
  template: `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      @switch (name) {
        @case ('mail') {
          <svg:rect x="3" y="5" width="18" height="14" rx="2"/>
          <svg:polyline points="3 7 12 13 21 7"/>
        }
        @case ('lock') {
          <svg:rect x="5" y="11" width="14" height="10" rx="2"/>
          <svg:path d="M8 11V7a4 4 0 0 1 8 0v4"/>
        }
        @case ('person') {
          <svg:circle cx="12" cy="8" r="4"/>
          <svg:path d="M4 21a8 8 0 0 1 16 0"/>
        }
        @case ('calendar') {
          <svg:rect x="3" y="5" width="18" height="16" rx="2"/>
          <svg:path d="M3 10h18M8 3v4M16 3v4"/>
        }
        @case ('eye') {
          <svg:path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/>
          <svg:circle cx="12" cy="12" r="3"/>
        }
        @case ('eye-off') {
          <svg:path d="M3 3l18 18"/>
          <svg:path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/>
          <svg:path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a17.5 17.5 0 0 1-3.2 4.3"/>
          <svg:path d="M6.6 6.6A17.3 17.3 0 0 0 2 12s3.5 7 10 7c1.6 0 3-.4 4.3-1"/>
        }
      }
    </svg>
  `,
})
export class FieldIcon {
  @Input({ required: true }) name!: 'mail' | 'lock' | 'person' | 'calendar' | 'eye' | 'eye-off';
}
