
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  Inject,
  PLATFORM_ID
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';

import {
  LibraryService,
  AttendanceLog,
  PaginatedLogs
} from '../../services/library';

@Component({
  selector: 'app-admin-attendance',
  standalone: false,
  templateUrl: './admin-attendance.html',
  styleUrl: './admin-attendance.css'
})
export class AdminAttendance implements OnInit {

  searchText = '';
  allLogs: AttendanceLog[] = [];

  currentPage = 1;
  perPage = 10;
  lastPage = 1;
  totalRecords = 0;

  constructor(
    private libraryService: LibraryService,
    private router: Router,
    private cdr: ChangeDetectorRef,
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

    this.loadLogs();
  }

  loadLogs() {
    console.log('Loading attendance records...');

    this.libraryService.getPaginatedLogs(
      this.currentPage,
      this.perPage
    ).subscribe({
      next: (response: PaginatedLogs) => {

        console.log('API RESPONSE:', response);

        this.allLogs = [...response.data];

        this.currentPage = response.current_page;
        this.lastPage = response.last_page;
        this.totalRecords = response.total;

        console.log('RECORDS ASSIGNED:', this.allLogs.length);

        this.cdr.detectChanges();

        // Check whether the records remain after the view updates.
        setTimeout(() => {
          console.log('AFTER VIEW UPDATE:', this.allLogs.length);
          console.log('FILTERED AFTER VIEW UPDATE:', this.filteredLogs.length);
        }, 1000);
      },

      error: (error) => {
        console.error('Failed to load attendance logs:', error);
      }
    });
  }

  get filteredLogs(): AttendanceLog[] {
    const query = this.searchText.toLowerCase().trim();

    return this.allLogs.filter(log =>
      (log.name || '').toLowerCase().includes(query) ||
      (log.student_id || '').toLowerCase().includes(query) ||
      (log.section || '').toLowerCase().includes(query)
    );
  }

  get activeCount(): number {
    return this.allLogs.filter(
      log => log.status === 'Inside Library'
    ).length;
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadLogs();
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.currentPage++;
      this.loadLogs();
    }
  }

  goToDashboard() {
    this.router.navigate(['/admin-dashboard']);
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
  formatTime(time: string | null | undefined): string {
  if (!time) return '—';
  const parts = time.split(':');
  let hours = parseInt(parts[0], 10);
  const minutes = parts[1] ?? '00';
  const seconds = parts[2] ?? '00';
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes}:${seconds} ${ampm}`;
}
}
