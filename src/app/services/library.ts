import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface UserAccount {
  id: string;
  name: string;
  course: string;
  section: string;
  role: 'student' | 'librarian' | 'admin';
}

export interface AttendanceLog {
  id?: number;
  student_id: string;
  name: string;
  course: string;
  section: string;
  date: string;
  time_in: string;
  time_out: string;
  status: 'Inside Library' | 'Completed';
}

@Injectable({
  providedIn: 'root'
})
export class LibraryService {
  private apiUrl = 'http://localhost:8000/api';
  private userKey = 'current_library_user';

  constructor(private http: HttpClient) {}

  login(id: string, password: string): Observable<UserAccount> {
    return this.http.post<UserAccount>(`${this.apiUrl}/login`, { id, password }).pipe(
      tap(user => localStorage.setItem(this.userKey, JSON.stringify(user)))
    );
  }

  getCurrentUser(): UserAccount | null {
    const saved = localStorage.getItem(this.userKey);
    return saved ? JSON.parse(saved) : null;
  }

  logout() {
    localStorage.removeItem(this.userKey);
  }

  getLogs(): Observable<AttendanceLog[]> {
    return this.http.get<AttendanceLog[]>(`${this.apiUrl}/logs`);
  }

  timeIn(student: { student_id: string; name: string; course: string; section: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/time-in`, student);
  }

  timeOut(studentId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/time-out`, { student_id: studentId });
  }

  getStudents(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/students`);
  }
}
