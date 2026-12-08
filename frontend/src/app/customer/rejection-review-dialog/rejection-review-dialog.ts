// src/app/rejection-review-dialog/rejection-review-dialog.ts

import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog'; // Added MatDialogModule
import { Loan } from '../../core/services/user/user.service';

/**
 * Interface for the data passed into the dialog.
 */
interface RejectionReviewData {
  loan: Loan; // Assuming the reason is attached to the loan object
}

@Component({
  selector: 'app-rejection-review-dialog',
  standalone: true,
  // Added MatDialogModule for completeness
  imports: [CommonModule, MatDialogModule], 
  template: `
    <div class="dialog">
      <h2 class="section-title">Your application needs a correction</h2>
      <p>We couldn't verify application {{ data.loan.id }}. This is what our staff told us:</p>

      <div class="dialog__reason">{{ data.loan.rejectionReason || 'No specific reason provided.' }}</div>

      <p>Once this is sorted out, send the application back to us for another check.</p>

      <div class="dialog__actions">
        <button type="button" (click)="dialogRef.close('cancel')" class="btn-outline">Cancel</button>
        <button type="button" (click)="dialogRef.close('re-apply')" class="btn-calc-apply">Apply again</button>
      </div>
    </div>
  `,
})
export class RejectionReviewDialogComponent {
  
  constructor(
    public dialogRef: MatDialogRef<RejectionReviewDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: RejectionReviewData
  ) {}
}