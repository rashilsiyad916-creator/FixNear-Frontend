import { Component } from '@angular/core';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'FixNearMe';
  routeLoading = false;
  private navTimer: any;

  constructor(private router: Router) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        clearTimeout(this.navTimer);
        // Small delay avoids flicker for instant navigations while still showing for real loads
        this.navTimer = setTimeout(() => (this.routeLoading = true), 120);
      } else if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        clearTimeout(this.navTimer);
        this.routeLoading = false;
      }
    });
  }
}
