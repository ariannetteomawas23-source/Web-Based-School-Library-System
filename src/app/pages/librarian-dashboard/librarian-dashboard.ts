
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import {
  LibraryService,
  AttendanceLog,
  PaginatedLogs
} from '../../services/library';

// Component settings.
@Component({
  selector: 'app-librarian-dashboard',
  standalone: false,
  templateUrl: './librarian-dashboard.html',
  styleUrl: './librarian-dashboard.css'
})
export class LibrarianDashboard implements OnInit {

  // Stores the search input.
  searchText = '';

  // Stores attendance records.
  allLogs: AttendanceLog[] = [];

  // Pagination properties.
  currentPage = 1;
  perPage = 10;
  lastPage = 1;
  totalRecords = 0;

  // Injects the required services.
  constructor(
    private libraryService: LibraryService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  // Runs when the dashboard loads.
  ngOnInit(): void {
    console.log('LIBRARIAN DASHBOARD INITIALIZED');

    // Gets the logged-in user.
    const user = this.libraryService.getCurrentUser();

    console.log('SAVED USER SESSION:', user);

    // Checks if the user is a librarian.
    if (!user || user.role !== 'librarian') {
      console.error('No valid librarian session found.');
      return;
    }

    this.loadLogs();
  }

  // Loads attendance records from the backend.
  loadLogs(): void {

    console.log('LOADING ATTENDANCE LOGS...');
    console.log('CURRENT PAGE:', this.currentPage);

    // Requests records for the current page.
    this.libraryService.getPaginatedLogs(
      this.currentPage,
      this.perPage
    ).subscribe({

      // Runs when records are received.
      next: (response: PaginatedLogs) => {

        console.log('ATTENDANCE RESPONSE:', response);

        // Checks if the response contains valid data.
        if (!response || !Array.isArray(response.data)) {
          console.error('Invalid attendance response:', response);

          this.allLogs = [];
          this.totalRecords = 0;

          this.cdr.detectChanges();
          return;
        }

        // Updates the records and pagination details.
        this.allLogs = response.data;
        this.currentPage = response.current_page;
        this.lastPage = response.last_page;
        this.totalRecords = response.total;

        console.log('RECORDS LOADED:', this.allLogs.length);
        console.log('TOTAL RECORDS:', this.totalRecords);

        this.cdr.markForCheck();
      },

      // Handles errors when loading records.
      error: (error) => {
        console.error('FAILED TO LOAD ATTENDANCE LOGS:', error);

        this.allLogs = [];
        this.totalRecords = 0;

        this.cdr.detectChanges();
      }

    });
  }

  // Searches records on the current page.
  get filteredLogs(): AttendanceLog[] {
    const query = this.searchText.toLowerCase().trim();

    return this.allLogs.filter(log =>
      log.name.toLowerCase().includes(query) ||
      log.student_id.toLowerCase().includes(query) ||
      (log.section || '').toLowerCase().includes(query)
    );
  }

  // Counts students currently inside the library on this page.
  get activeCount(): number {
    return this.allLogs.filter(
      log => log.status === 'Inside Library'
    ).length;
  }

  // Goes to the previous page.
  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadLogs();
    }
  }

  // Goes to the next page.
  nextPage(): void {
    if (this.currentPage < this.lastPage) {
      this.currentPage++;
      this.loadLogs();
    }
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

  // Logs out the librarian.
  logout(): void {
    this.libraryService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },

      // Clears local user data if logout fails.
      error: (error) => {
        console.error('Logout failed:', error);

        this.libraryService.clearLocalUser();
        this.router.navigate(['/login']);
      }
    });
  }
}
