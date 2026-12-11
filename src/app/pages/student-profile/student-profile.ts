import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LibraryService, AttendanceLog, UserAccount } from '../../services/library';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [CommonModule],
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
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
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
      this.attendanceLogs = logs.filter(log => log.student_id === this.student.id);
      this.isCheckedIn = this.attendanceLogs.some(log => log.status === 'Inside Library');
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
      }).subscribe(() => this.loadMyLogs());
    } else {
      this.libraryService.timeOut(this.student.id).subscribe(() => this.loadMyLogs());
    }
  }

  logout() {
    this.libraryService.logout();
    this.router.navigate(['/login']);
  }
}
