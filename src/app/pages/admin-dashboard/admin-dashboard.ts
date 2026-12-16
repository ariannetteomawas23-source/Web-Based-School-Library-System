
import {
  Component,
  OnInit,
  Inject,
  PLATFORM_ID
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { LibraryService, UserAccount } from '../../services/library';

@Component({
  selector: 'app-admin-dashboard',
  standalone: false,
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboard implements OnInit {

  admin: UserAccount = {
    id: '',
    name: 'Administrator',
    course: '',
    section: '',
    role: 'admin',
    token: ''
  };

  constructor(
    private libraryService: LibraryService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const currentUser = this.libraryService.getCurrentUser();

    if (!currentUser || currentUser.role !== 'admin') {
      this.router.navigate(['/login']);
      return;
    }

    this.admin = currentUser;
  }

  logout() {
    this.libraryService.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => {
        this.libraryService.clearLocalUser();
        this.router.navigate(['/login']);
      }
    });
  }
}
