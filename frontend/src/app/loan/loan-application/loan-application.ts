// src/app/loan/loan-application/loan-application.ts

import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { BullionService, karatKey } from '../../core/services/bullion.service';
import { InrPipe } from '../../shared/inr.pipe';
// Assuming UserService is now UserService (class name) and file is user.service.ts
import { UserService } from '../../core/services/user/user.service'; // Adjust path/name if necessary
import { debounceTime } from 'rxjs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Observable } from 'rxjs'; // Import Observable for type safety

// --- NEW/UPDATED INTERFACES (defined in user.service.ts, copied here for context) ---
interface CustomerDetailsResponse {
  id: number;
  fullName: string;
  knNumber: string;
  gender: string;
  mobileNumber: string;
  emailId: string;
  kycVerified: boolean;
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  branchName: string;
}

interface LoanApplicationPayload {
    customerId: number | null;
    amountSeeking: number;
    itemType: string;
    numberOfItems: number;
    purity: string;
    netWeight: number;
    photos: File | null;
    acknowledgement: boolean;
}

interface LoanSubmitResponse {
    message: string;
    rid: string;
}
// ----------------------------------------------------------------------------------

@Component({
  selector: 'app-loan-application',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, MatSnackBarModule, InrPipe],
  templateUrl: './loan-application.html',
  styleUrls: ['./loan-application.css']
})
export class LoanApplication implements OnInit {
  loanForm!: FormGroup;
  estimatedLoanAmount: number = 0;

  /** null until the customer's details have loaded */
  kycVerified: boolean | null = null;
  customerId: number | null = null;

  private liveGoldRates: Record<string, number> = {};
  private LTV_RATIO = 0.75;

  // Constructor adjusted to use UserService (assuming class name)
  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private router: Router,
    private snackBar: MatSnackBar,
    private bullionService: BullionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loanForm = this.fb.group({
      // Customer Details (Set to disabled for read-only)
      fullName: [{ value: '', disabled: true }, Validators.required],
      knNumber: [{ value: '', disabled: true }, Validators.required],
      gender: [{ value: '', disabled: true }, Validators.required],
      mobileNumber: [{ value: '', disabled: true }, [Validators.required, Validators.pattern("^[0-9]{10}$")]],
      emailId: [{ value: '', disabled: true }, [Validators.required, Validators.email]],

      // Gold Details (Editable)
      itemType: ['', Validators.required],
      numberOfItems: [1, [Validators.required, Validators.min(1)]],
      purity: ['', Validators.required],
      netWeight: ['', [Validators.required, Validators.min(0.1)]],
      photos: [null],

      // Financial & Bank Details (Only amountSeeking is editable)
      amountSeeking: ['', [Validators.required, Validators.min(1000)]],
      bankName: [{ value: '', disabled: true }, Validators.required],
      accountHolderName: [{ value: '', disabled: true }, Validators.required],
      accountNumber: [{ value: '', disabled: true }, [Validators.required, Validators.pattern("^[0-9]*$"), Validators.minLength(9), Validators.maxLength(18)]],
      ifscCode: [{ value: '', disabled: true }, [Validators.required, Validators.pattern("^[A-Z]{4}0[A-Z0-9]{6}$")]],
      branchName: [{ value: '', disabled: true }, Validators.required],

      acknowledgement: [false, Validators.requiredTrue]
    });

    this.fetchCustomerPrefillDetails();

    this.bullionService.getLiveGoldRates().subscribe({
      next: rates => {
        rates.forEach(r => (this.liveGoldRates[karatKey(r.karat)] = r.ratePerGram));
        this.calculateEstimate(this.f['purity'].value, this.f['netWeight'].value);
        this.cdr.markForCheck();
      },
      error: err => console.error('Could not fetch gold rates:', err)
    });

    this.loanForm.valueChanges.pipe(
      debounceTime(300)
    ).subscribe(() => {
      this.calculateEstimate(this.f['purity'].value, this.f['netWeight'].value);
      this.cdr.markForCheck();
    });
  }

  // NEW METHOD: Fetches customer details for pre-filling and checks KYC status
  private fetchCustomerPrefillDetails(): void {
    // FIX TS2339: Property 'getPrefillDetails' does not exist on type 'UserService'
    // This is fixed by defining getPrefillDetails() in the UserService.
    this.userService.getPrefillDetails().subscribe({
      next: (data: CustomerDetailsResponse) => {
        this.customerId = data.id;
        this.kycVerified = data.kycVerified;
        this.cdr.markForCheck();

        if (this.kycVerified) {
          this.loanForm.patchValue({
            fullName: data.fullName,
            knNumber: data.knNumber,
            gender: data.gender,
            mobileNumber: data.mobileNumber,
            emailId: data.emailId,
            bankName: data.bankName,
            accountHolderName: data.accountHolderName,
            accountNumber: data.accountNumber,
            ifscCode: data.ifscCode,
            branchName: data.branchName
          });
          //this.snackBar.open('KYC Verified. Your details have been pre-filled.', 'Dismiss', { duration: 5000, verticalPosition: 'top' });
        } else {
          //this.snackBar.open('KYC NOT Verified. Cannot submit loan application.', 'Error', { duration: 0, verticalPosition: 'top' });
        }
      },
      // FIX TS7006: Parameter 'err' implicitly has an 'any' type.
      error: (err: any) => {
        this.kycVerified = false;
        this.cdr.markForCheck();
        //this.snackBar.open('Error fetching details. Is KYC verified?', 'Error', { duration: 5000, verticalPosition: 'top' });
        console.error('API Error:', err);
      }
    });
  }

  private calculateEstimate(purity: string, netWeight: number): void {
    const rate = this.liveGoldRates[purity];
    if (rate && netWeight > 0) {
      const totalValue = rate * netWeight;
      this.estimatedLoanAmount = totalValue * this.LTV_RATIO;
    } else {
      this.estimatedLoanAmount = 0;
    }
  }

  onSubmit(): void {
    if (!this.kycVerified || !this.customerId) {
        this.snackBar.open('Application failed. KYC is not verified or Customer ID is missing.', 'Close', {
          duration: 4000,
          horizontalPosition: 'end',
          verticalPosition: 'top'
        });
        return;
    }

    if (this.loanForm.valid) {
      const rawData = this.loanForm.getRawValue();

      // Construct the payload matching the LoanApplicationPayload interface
      const payload: LoanApplicationPayload = {
        customerId: this.customerId, // Pass the fetched ID
        amountSeeking: rawData.amountSeeking,
        itemType: rawData.itemType,
        numberOfItems: rawData.numberOfItems,
        purity: rawData.purity,
        netWeight: rawData.netWeight,
        photos: rawData.photos,
        acknowledgement: rawData.acknowledgement
      };

      this.userService.addLoan(payload).subscribe({
        next: (response: LoanSubmitResponse) => {
          this.snackBar.open('Loan application submitted successfully! Reference ID: ' + response.rid, 'Close', {
            duration: 5000,
            horizontalPosition: 'end',
            verticalPosition: 'top'
          });
          this.router.navigate(['/dashboard']);
        },
        error: (err: any) => {
          this.snackBar.open('Submission failed: ' + (err.error?.message || 'Server error'), 'Close', {
            duration: 4000,
            horizontalPosition: 'end',
            verticalPosition: 'top'
          });
        }
      });
    } else {
      this.loanForm.markAllAsTouched();
    }
  }

  showError(name: string): boolean {
    const control = this.loanForm.get(name);
    return !!control && control.invalid && control.touched;
  }

  get f() { return this.loanForm.controls; }
}