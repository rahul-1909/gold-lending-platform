import { Component, Input } from '@angular/core';
import { LoanStep, loanSteps, statusLabel } from './loan-status';

/** The seven-step progress bar shown on every loan. */
@Component({
  selector: 'app-loan-track',
  standalone: true,
  template: `
    @if (steps.length) {
      <div class="steps-track" role="img" [attr.aria-label]="'Application progress: ' + label">
        @for (step of steps; track step.label) {
          <div class="step-node" [class.is-done]="step.state === 'done'" [class.is-current]="step.state === 'current'">
            <span class="step-node__bar"></span>
            <span class="step-node__label">{{ step.label }}</span>
          </div>
        }
      </div>
    }
  `,
})
export class LoanTrack {
  steps: LoanStep[] = [];
  label = '';

  @Input({ required: true }) set status(value: string) {
    this.steps = loanSteps(value);
    this.label = statusLabel(value);
  }
}
