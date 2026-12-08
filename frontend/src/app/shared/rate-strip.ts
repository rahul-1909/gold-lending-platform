import { Component, Input } from '@angular/core';
import { InrPipe } from './inr.pipe';

export interface RateItem {
  label: string;
  rate: number | null;
}

/** Full-width dark band with today's gold rates. */
@Component({
  selector: 'app-rate-strip',
  standalone: true,
  imports: [InrPipe],
  styles: ':host { display: block; }',
  template: `
    <section id="gold-rates" class="rate-strip" aria-label="Today's gold rate">
      <div class="container rate-strip__inner">
        <div class="rate-strip__left">
          <div class="rate-strip__heading">
            <span>Today's Gold Rate</span>
            <span class="rate-strip__live">Live</span>
          </div>
          <div class="rate-strip__values">
            @for (item of rates; track item.label) {
              <div class="rate-item">
                <span class="rate-item__figure">{{ item.rate | inr }}</span>
                <span class="rate-item__caption">{{ item.label }} <em>Per Gram</em></span>
              </div>
            }
          </div>
        </div>
        <div class="rate-strip__updated">Live rates from Star Finance</div>
      </div>
      <div class="rate-strip__rule" aria-hidden="true"></div>
    </section>
  `,
})
export class RateStrip {
  @Input({ required: true }) rates: RateItem[] = [];
}
