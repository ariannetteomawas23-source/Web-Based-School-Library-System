
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import {
  LibraryService,
  AttendanceLog,
  PaginatedLogs
} from '../../services/library';

@Component({
  selector: 'app-librarian-dashboard',
  standalone: false,
  templateUrl: './librarian-dashboard.html',
  styleUrl: './librarian-dashboard.css'
})
export class LibrarianDashboard implements OnInit {

  searchText = '';

  allLogs: AttendanceLog[] = [];

  // Pagination properties
  currentPage = 1;
  perPage = 10;
  lastPage = 1;
  totalRecords = 0;

  constructor(
    private libraryService: LibraryService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('LIBRARIAN DASHBOARD INITIALIZED');

    const user = this.libraryService.getCurrentUser();

    console.log('SAVED USER SESSION:', user);

    if (!user || user.role !== 'librarian') {
      console.error('No valid librarian session found.');
      return;
    }

    this.loadLogs();
  }

  // LOAD ATTENDANCE RECORDS
  loadLogs(): void {

    console.log('LOADING ATTENDANCE LOGS...');
    console.log('CURRENT PAGE:', this.currentPage);

    this.libraryService.getPaginatedLogs(
      this.currentPage,
      this.perPage
    ).subscribe({

      next: (response: PaginatedLogs) => {

        console.log('ATTENDANCE RESPONSE:', response);

        if (!response || !Array.isArray(response.data)) {
          console.error('Invalid attendance response:', response);

          this.allLogs = [];
          this.totalRecords = 0;

          this.cdr.detectChanges();
          return;
        }

        this.allLogs = response.data;
this.currentPage = response.current_page;
this.lastPage = response.last_page;
this.totalRecords = response.total;

console.log('RECORDS LOADED:', this.allLogs.length);
console.log('TOTAL RECORDS:', this.totalRecords);

this.cdr.markForCheck();
      },

      error: (error) => {
        console.error('FAILED TO LOAD ATTENDANCE LOGS:', error);

        this.allLogs = [];
        this.totalRecords = 0;

        this.cdr.detectChanges();
      }

    });
  }

  // SEARCH RECORDS ON CURRENT PAGE
  get filteredLogs(): AttendanceLog[] {
    const query = this.searchText.toLowerCase().trim();

    return this.allLogs.filter(log =>
      log.name.toLowerCase().includes(query) ||
      log.student_id.toLowerCase().includes(query) ||
      (log.section || '').toLowerCase().includes(query)
    );
  }

  // COUNT STUDENTS CURRENTLY INSIDE
  get activeCount(): number {
    return this.allLogs.filter(
      log => log.status === 'Inside Library'
    ).length;
  }

  // PREVIOUS PAGE
  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadLogs();
    }
  }

  // NEXT PAGE
  nextPage(): void {
    if (this.currentPage < this.lastPage) {
      this.currentPage++;
      this.loadLogs();
    }
  }

  // LOGOUT
  logout(): void {
    this.libraryService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('Logout failed:', error);

        this.libraryService.clearLocalUser();
        this.router.navigate(['/login']);
      }
    });
  }
}
