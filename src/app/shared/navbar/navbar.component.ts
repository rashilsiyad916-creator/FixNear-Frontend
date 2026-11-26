import { Component, HostListener, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnDestroy {
  menuOpen = false;
  scrolled = false;
  avatarFailed = false;
  private userSub?: Subscription;

  constructor(public authService: AuthService) {
    this.userSub = this.authService.currentUser$.subscribe(() => {
      this.avatarFailed = false;
    });
  }

  ngOnDestroy(): void {
    this.userSub?.unsubscribe();
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.scrolled = window.scrollY > 8;
  }

  onAvatarError(): void {
    this.avatarFailed = true;
  }

  logout(): void {
    this.authService.logout();
    this.menuOpen = false;
  }
}
