import {
  Component,
  OnInit,
  ChangeDetectorRef,
  Inject,
  PLATFORM_ID
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { LibraryService, AttendanceLog, UserAccount } from '../../services/library';

@Component({
  selector: 'app-student-profile',
  standalone: false,
  templateUrl: './student-profile.html',
  styleUrl: './student-profile.css'
})
export class StudentProfile implements OnInit {
  student!: UserAccount;
  attendanceLogs: AttendanceLog[] = [];
  isCheckedIn = false;

  constructor(
    private libraryService: LibraryService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    // Only access localStorage in the browser
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const currentUser = this.libraryService.getCurrentUser();

    if (!currentUser || currentUser.role !== 'student') {
      this.router.navigate(['/login']);
      return;
    }

    this.student = currentUser;
    this.loadMyLogs();
  }

  loadMyLogs() {
    this.libraryService.getLogs().subscribe(logs => {
      this.attendanceLogs = logs.filter(
        log => log.student_id === this.student.id
      );

      this.isCheckedIn = this.attendanceLogs.some(
        log => log.status === 'Inside Library'
      );

      this.cdr.detectChanges();
    });
  }

  toggleAttendance() {
    if (!this.isCheckedIn) {
      this.libraryService.timeIn({
        student_id: this.student.id,
        name: this.student.name,
        course: this.student.course,
        section: this.student.section || 'N/A'
      }).subscribe({
        next: () => this.loadMyLogs(),
        error: error => {
          console.error('Time In failed:', error);
          alert(error.error?.message || 'Unable to time in.');
        }
      });
    } else {
      this.libraryService.timeOut(this.student.id).subscribe({
        next: () => this.loadMyLogs(),
        error: error => {
          console.error('Time Out failed:', error);
          alert(error.error?.message || 'Unable to time out.');
        }
      });
    }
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
