import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LibraryService, AttendanceLog } from '../../services/library';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './student-profile.html',
  styleUrl: './student-profile.css'
})
export class StudentProfile implements OnInit {
  student = {
    studentId: '',
    name: '',
    course: ''
  };

  attendanceLogs: AttendanceLog[] = [];
  isCheckedIn = false;

  constructor(private libraryService: LibraryService, private router: Router) {}

  ngOnInit() {
    const currentUser = this.libraryService.getCurrentUser();

    if (!currentUser || currentUser.role !== 'student') {
      this.router.navigate(['/login']);
      return;
    }

    this.student = {
      studentId: currentUser.id,
      name: currentUser.name,
      course: currentUser.course
    };

    this.loadMyLogs();
  }

  loadMyLogs() {
    this.attendanceLogs = this.libraryService.getLogsByStudent(this.student.studentId);
    this.isCheckedIn = this.attendanceLogs.some(log => log.status === 'Inside Library');
  }

  toggleAttendance() {
    if (!this.isCheckedIn) {
      this.libraryService.timeIn(this.student);
    } else {
      this.libraryService.timeOut(this.student.studentId);
    }
    this.loadMyLogs();
  }

  logout() {
    this.libraryService.logout();
    this.router.navigate(['/login']);
  }
}
