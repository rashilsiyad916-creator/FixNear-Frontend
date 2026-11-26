import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-admin-login',
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.css']
})
export class AdminLoginComponent {
  email = '';
  password = '';
  loading = false;
  message = '';

  constructor(private auth: AuthService, private router: Router, private toast: ToastService) {}

  login(): void {
    if (!this.email.trim() || !this.password) {
      this.message = 'Please enter admin email and password.';
      return;
    }
    this.loading = true;
    this.message = '';
    this.auth.login({ email: this.email.trim(), password: this.password }).subscribe({
      next: res => {
        if (res.role === 'Admin' || res.role === 'SuperAdmin') {
          this.toast.success(`Welcome ${res.fullName.split(' ')[0]}! Admin dashboard ready.`);
          this.router.navigate(['/admin']);
        } else {
          this.loading = false;
          this.message = 'This account does not have admin access.';
          this.auth.logout();
        }
      },
      error: err => {
        this.loading = false;
        this.message = err?.error?.message || 'Invalid admin credentials.';
      }
    });
  }
}