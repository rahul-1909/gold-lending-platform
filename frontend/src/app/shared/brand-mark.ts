import { Component, Input } from '@angular/core';

/** The gold star used beside the Star Finance name. */
@Component({
  selector: 'app-brand-mark',
  standalone: true,
  template: `
    <svg [attr.width]="size" [attr.height]="size" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" stroke="#e6c46a" stroke-width="1.75" stroke-linejoin="round"/>
      <path d="M12 2L14.8 9.2L22 12" stroke="#f7df98" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M12 22L9.2 14.8L2 12" stroke="#c89a35" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `,
})
export class BrandMark {
  @Input() size = 26;
}
