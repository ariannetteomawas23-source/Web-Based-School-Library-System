import { Injectable } from '@angular/core';

export interface UserAccount {
  id: string;
  password: string;
  name: string;
  course: string;
  role: 'student' | 'librarian';
}

export interface AttendanceLog {
  studentId: string;
  name: string;
  course: string;
  date: string;
  timeIn: string;
  timeOut: string;
  status: 'Inside Library' | 'Completed';
}

@Injectable({
  providedIn: 'root'
})
export class LibraryService {
  private storageKey = 'school_library_logs';
  private userKey = 'current_library_user';

  // Pretend database of 3 students + 1 librarian
  private users: UserAccount[] = [
    { id: '2026-00123', password: 'pass123', name: 'Juan Dela Cruz', course: 'BSIT - 3A', role: 'student' },
    { id: '2026-00456', password: 'pass456', name: 'Maria Clara', course: 'BSED - 2B', role: 'student' },
    { id: '2026-00789', password: 'pass789', name: 'Jose Rizal', course: 'BSCS - 4A', role: 'student' },
    { id: 'admin', password: 'admin123', name: 'Head Librarian', course: 'Library Staff', role: 'librarian' }
  ];

  private defaultLogs: AttendanceLog[] = [
    { studentId: '2026-00456', name: 'Maria Clara', course: 'BSED - 2B', date: 'Dec 11, 2026', timeIn: '10:30 AM', timeOut: '12:15 PM', status: 'Completed' },
    { studentId: '2026-00789', name: 'Jose Rizal', course: 'BSCS - 4A', date: 'Dec 11, 2026', timeIn: '08:00 AM', timeOut: '--:--', status: 'Inside Library' }
  ];

  // Validate ID and password
  login(id: string, password: string): UserAccount | null {
    const found = this.users.find(u => u.id === id.trim() && u.password === password);
    if (found) {
      localStorage.setItem(this.userKey, JSON.stringify(found));
      return found;
    }
    return null;
  }

  getCurrentUser(): UserAccount | null {
    const saved = localStorage.getItem(this.userKey);
    return saved ? JSON.parse(saved) : null;
  }

  logout() {
    localStorage.removeItem(this.userKey);
  }

  getLogs(): AttendanceLog[] {
    const saved = localStorage.getItem(this.storageKey);
    if (saved) {
      return JSON.parse(saved);
    }
    this.saveLogs(this.defaultLogs);
    return this.defaultLogs;
  }

  saveLogs(logs: AttendanceLog[]) {
    localStorage.setItem(this.storageKey, JSON.stringify(logs));
  }

  getLogsByStudent(studentId: string): AttendanceLog[] {
    return this.getLogs().filter(log => log.studentId === studentId);
  }

  timeIn(student: { studentId: string; name: string; course: string }) {
    const logs = this.getLogs();
    const now = new Date();
    const currentDate = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const currentTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    logs.unshift({
      studentId: student.studentId,
      name: student.name,
      course: student.course,
      date: currentDate,
      timeIn: currentTime,
      timeOut: '--:--',
      status: 'Inside Library'
    });

    this.saveLogs(logs);
  }

  timeOut(studentId: string) {
    const logs = this.getLogs();
    const activeLog = logs.find(log => log.studentId === studentId && log.status === 'Inside Library');

    if (activeLog) {
      const now = new Date();
      activeLog.timeOut = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      activeLog.status = 'Completed';
      this.saveLogs(logs);
    }
  }
}
