import { Component, output } from '@angular/core';

/** "Continue with" buttons shared by sign-in and sign-up. */
@Component({
  selector: 'app-social-buttons',
  standalone: true,
  template: `
    <div class="social-block">
      <div class="divider-or">OR</div>
      <div class="social-buttons">
        <button type="button" class="btn-social" (click)="google.emit()">
          <span class="social-badge" aria-hidden="true">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20.5 12.2c0-.7-.1-1.4-.2-2H12v4h4.8c-.2 1.2-.9 2.2-2 2.9v2.4h3.2c1.9-1.7 2.5-4.3 2.5-7.3Z"/>
              <path d="M12 21c2.7 0 4.9-.9 6.5-2.4l-3.2-2.4c-.9.6-2 1-3.3 1-2.5 0-4.7-1.7-5.5-4H3.2v2.5C4.8 18.9 8.1 21 12 21Z"/>
              <path d="M6.5 13.2A5.8 5.8 0 0 1 6.2 12c0-.4.1-.8.3-1.2V8.3H3.2A9 9 0 0 0 3 12c0 1.4.3 2.7.9 3.9l2.6-2.7Z"/>
              <path d="M12 6.8c1.5 0 2.8.5 3.8 1.5l2.8-2.8C16.9 3.9 14.7 3 12 3 8.1 3 4.8 5.1 3.2 8.3l3.3 2.5c.8-2.3 3-4 5.5-4Z"/>
            </svg>
          </span>
          <span>Continue with Google</span>
        </button>
        <button type="button" class="btn-social" (click)="facebook.emit()">
          <span class="social-badge" aria-hidden="true">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M15 3h-3a4 4 0 0 0-4 4v3H5v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2V3Z"/>
            </svg>
          </span>
          <span>Continue with Facebook</span>
        </button>
      </div>
    </div>
  `,
})
export class SocialButtons {
  google = output<void>();
  facebook = output<void>();
}
