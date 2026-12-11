import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LibraryService, AttendanceLog } from '../../services/library';

@Component({
  selector: 'app-librarian-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './librarian-dashboard.html',
  styleUrl: './librarian-dashboard.css'
})
export class LibrarianDashboard implements OnInit {
  searchText = '';
  allLogs: AttendanceLog[] = [];

  constructor(
    private libraryService: LibraryService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.libraryService.getLogs().subscribe(logs => {
      this.allLogs = logs;
      this.cdr.detectChanges(); // Tells zoneless Angular to update the screen immediately
    });
  }

  get filteredLogs() {
    const query = this.searchText.toLowerCase();
    return this.allLogs.filter(log =>
      log.name.toLowerCase().includes(query) ||
      log.student_id.toLowerCase().includes(query) ||
      (log.section || '').toLowerCase().includes(query)
    );
  }

  get activeCount() {
    return this.allLogs.filter(log => log.status === 'Inside Library').length;
  }

  logout() {
    this.libraryService.logout();
    this.router.navigate(['/login']);
  }
}
