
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

// Component settings.
@Component({
  selector: 'app-student-profile',
  standalone: false,
  templateUrl: './student-profile.html',
  styleUrl: './student-profile.css'
})
export class StudentProfile implements OnInit {

  // Student information and attendance records.
  student!: UserAccount;
  attendanceLogs: AttendanceLog[] = [];
  isCheckedIn = false;

  // Injects the required services.
  constructor(
    private libraryService: LibraryService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  // Runs when the page loads.
  ngOnInit() {
    // Checks if the app is running in a browser.
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // Gets the logged-in user.
    const currentUser = this.libraryService.getCurrentUser();

    // Redirects users who are not students.
    if (!currentUser || currentUser.role !== 'student') {
      this.router.navigate(['/login']);
      return;
    }

    // Saves student information and loads attendance records.
    this.student = currentUser;
    this.loadMyLogs();
  }

  // Loads the student's attendance records.
  loadMyLogs() {
    this.libraryService.getLogs().subscribe(logs => {

      // Filters records using the student's ID.
      this.attendanceLogs = logs.filter(
        log => log.student_id === this.student.id
      );

      // Checks if the student is inside the library.
      this.isCheckedIn = this.attendanceLogs.some(
        log => log.status === 'Inside Library'
      );

      this.cdr.detectChanges();
    });
  }

  // Handles Time In and Time Out.
  toggleAttendance() {

    // Records Time In if the student is not checked in.
    if (!this.isCheckedIn) {
      this.libraryService.timeIn({
        student_id: this.student.id,
        name: this.student.name,
        course: this.student.course,
        section: this.student.section || 'N/A'
      }).subscribe({
        next: () => this.loadMyLogs(),

        // Displays an error if Time In fails.
        error: error => {
          console.error('Time In failed:', error);
          alert(error.error?.message || 'Unable to time in.');
        }
      });
    } else {

      // Records Time Out if the student is checked in.
      this.libraryService.timeOut(this.student.id).subscribe({
        next: () => this.loadMyLogs(),

        // Displays an error if Time Out fails.
        error: error => {
          console.error('Time Out failed:', error);
          alert(error.error?.message || 'Unable to time out.');
        }
      });
    }
  }



  // Logs out the student.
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
}// Re



