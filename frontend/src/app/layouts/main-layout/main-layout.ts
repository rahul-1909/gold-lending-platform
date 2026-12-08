import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';

// --- CHANGE: Using your class names 'Header' and 'Footer' ---
import { Header } from '../../core/header/header';
import { EmployeeHeader } from '../../core/employee-header/employee-header';
import { AuthService } from '../../core/services/auth.service';
import { Footer } from '../../core/footer/footer';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  // --- CHANGE: Using your class names 'Header' and 'Footer' here too ---
  imports: [CommonModule, RouterOutlet, Header, EmployeeHeader, Footer],
  templateUrl: './main-layout.html',
  styleUrls: ['./main-layout.css']
})
export class MainLayoutComponent {
  /** Staff can open the About and legal pages too; keep their own navigation there. */
  readonly isEmployee = inject(AuthService).getRoleType() === 'employee';

}