
import {
  Component,
  OnInit,
  Inject,
  PLATFORM_ID
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { LibraryService, UserAccount } from '../../services/library';

// Component settings.
@Component({
  selector: 'app-admin-dashboard',
  standalone: false,
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboard implements OnInit {

  // Stores administrator information.
  admin: UserAccount = {
    id: '',
    name: 'Administrator',
    course: '',
    section: '',
    role: 'admin',
    token: ''
  };

  // Injects the required services.
  constructor(
    private libraryService: LibraryService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  // Runs when the dashboard loads.
  ngOnInit() {

    // Checks if the app is running in the browser.
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // Gets the logged-in user.
    const currentUser = this.libraryService.getCurrentUser();

    // Checks if the user is an administrator.
    if (!currentUser || currentUser.role !== 'admin') {
      this.router.navigate(['/login']);
      return;
    }

    // Stores administrator information.
    this.admin = currentUser;
  }

  // Logs out the administrator.
  logout() {
    this.libraryService.logout().subscribe({
      next: () => this.router.navigate(['/login']),

      // Clears local user data if logout fails.
      error: () => {
        this.libraryService.clearLocalUser();
        this.router.navigate(['/login']);
      }
    });
  }
}
