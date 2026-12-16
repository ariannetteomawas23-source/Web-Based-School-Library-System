
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

// =====================================================
// 1. INTERFACES
// These define the structure of data used by the system.
// =====================================================

// User account information returned after login
export interface UserAccount {
  id: string;
  name: string;
  course: string;
  section: string;
  year_level?: string;
  role: 'student' | 'librarian' | 'admin';
  token: string;
}

// Student attendance record
export interface AttendanceLog {
  id?: number;
  student_id: string;
  name: string;
  course: string;
  section: string;
  date: string;
  time_in: string;
  time_out: string | null;
  status: 'Inside Library' | 'Completed';
}

// Paginated attendance records
export interface PaginatedLogs {
  current_page: number;
  data: AttendanceLog[];
  last_page: number;
  per_page: number;
  total: number;
}

// Student information
export interface Student {
  student_id: string;
  name: string;
  course: string;
  section: string;
  year_level: string;
}

// Paginated student records
export interface PaginatedStudents {
  current_page: number;
  data: Student[];
  last_page: number;
  per_page: number;
  total: number;
}

// Section information used during registration
export interface StudentSection {
  id: number;
  section_name: string;
}

// Year levels and their corresponding sections
export interface StudentYearLevel {
  id: number;
  year_name: string;
  sections: StudentSection[];
}

// Response containing available year levels and sections
export interface StudentGroupsResponse {
  year_levels: StudentYearLevel[];
}

// Section management information
export interface Section {
  id: number;
  section_name: string;
  year_level_id: number;
  year_name: string;
  status: 'active' | 'inactive';
}

// Staff account information
export interface Staff {
  email: string;
  name: string;
  role: 'librarian' | 'admin';
}

// Response after staff operations
export interface StaffResponse {
  message: string;
}


// =====================================================
// 2. LIBRARY SERVICE
// This service connects Angular to the Lumen API.
// =====================================================

@Injectable({
  providedIn: 'root'
})
export class LibraryService {

  // Base URL of the Lumen backend API
  private apiUrl = 'http://localhost:8000/api';

  // Local storage key for the logged-in user's information
  private userKey = 'current_library_user';

  constructor(private http: HttpClient) {}


  // =====================================================
  // 3. LOCAL STORAGE AND USER SESSION
  // Stores and retrieves the currently logged-in user.
  // =====================================================

  // Checks whether browser local storage is available
  private hasStorage(): boolean {
    return typeof window !== 'undefined' &&
      typeof window.localStorage !== 'undefined';
  }

  // Removes the saved user session
  clearLocalUser() {
    if (this.hasStorage()) {
      localStorage.removeItem(this.userKey);
    }
  }

  // Retrieves the currently logged-in user's information
  getCurrentUser(): UserAccount | null {
    if (!this.hasStorage()) {
      return null;
    }

    const saved = localStorage.getItem(this.userKey);

    return saved ? JSON.parse(saved) : null;
  }


  // =====================================================
  // 4. AUTHENTICATION METHODS
  // Handles login, authorization headers, and logout.
  // =====================================================

  // Sends login credentials to Lumen and saves the returned user data
  login(id: string, password: string): Observable<UserAccount> {
    return this.http.post<UserAccount>(
      `${this.apiUrl}/login`,
      { id, password }
    ).pipe(
      tap(user => {
        if (this.hasStorage()) {
          localStorage.setItem(this.userKey, JSON.stringify(user));
        }
      })
    );
  }

  // Adds the authentication token to protected API requests
  private authHeaders() {
    const user = this.getCurrentUser();

    return new HttpHeaders({
      Authorization: `Bearer ${user?.token || ''}`
    });
  }

  // Sends logout request to Lumen and clears the local session
  logout(): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/logout`,
      {},
      { headers: this.authHeaders() }
    ).pipe(
      tap(() => {
        this.clearLocalUser();
      })
    );
  }


  // =====================================================
  // 5. ATTENDANCE METHODS
  // Retrieves attendance records and handles time-in/time-out.
  // =====================================================

  // Retrieves attendance logs from the backend
  getLogs(): Observable<AttendanceLog[]> {
    return this.http.get<AttendanceLog[]>(
      `${this.apiUrl}/logs`,
      { headers: this.authHeaders() }
    );
  }

  // Retrieves attendance logs with pagination
  getPaginatedLogs(
    page: number = 1,
    perPage: number = 10
  ): Observable<PaginatedLogs> {

    const params = new HttpParams()
      .set('page', page)
      .set('per_page', perPage);

    return this.http.get<PaginatedLogs>(
      `${this.apiUrl}/logs`,
      {
        headers: this.authHeaders(),
        params: params
      }
    );
  }

  // Records a student's time-in
  timeIn(student: {
    student_id: string;
    name: string;
    course: string;
    section: string;
  }): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/time-in`,
      student,
      { headers: this.authHeaders() }
    );
  }

  // Records a student's time-out
  timeOut(studentId: string): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/time-out`,
      { student_id: studentId },
      { headers: this.authHeaders() }
    );
  }


  // =====================================================
  // 6. STUDENT MANAGEMENT METHODS
  // Retrieves student records and updates student information.
  // =====================================================

  // Retrieves student records with pagination and optional filters
  getStudents(
    page: number = 1,
    perPage: number = 10,
    yearLevel: string = '',
    section: string = ''
  ): Observable<PaginatedStudents> {

    let params = new HttpParams()
      .set('page', page)
      .set('per_page', perPage);

    if (yearLevel) {
      params = params.set('year_level', yearLevel);
    }

    if (section) {
      params = params.set('section', section);
    }

    return this.http.get<PaginatedStudents>(
      `${this.apiUrl}/students`,
      {
        headers: this.authHeaders(),
        params
      }
    );
  }

  // Updates an existing student's information
  updateStudent(
    studentId: string,
    student: {
      name: string;
      course: string;
      section_id: number;
    }
  ): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/students/${encodeURIComponent(studentId)}`,
      student,
      { headers: this.authHeaders() }
    );
  }

  // Retrieves year levels and their corresponding sections
  getStudentGroups(): Observable<StudentGroupsResponse> {
    return this.http.get<StudentGroupsResponse>(
      `${this.apiUrl}/student-groups`,
      { headers: this.authHeaders() }
    );
  }


  // =====================================================
  // 7. STAFF MANAGEMENT METHODS
  // Handles librarian and admin account records.
  // =====================================================

  // Retrieves all staff accounts
  getStaff(): Observable<Staff[]> {
    return this.http.get<Staff[]>(
      `${this.apiUrl}/staff`,
      { headers: this.authHeaders() }
    );
  }

  // Adds a new staff account
  addStaff(staff: {
    name: string;
    email: string;
    password: string;
  }): Observable<StaffResponse> {
    return this.http.post<StaffResponse>(
      `${this.apiUrl}/staff`,
      staff,
      { headers: this.authHeaders() }
    );
  }

  // Updates an existing staff account
  updateStaff(
    oldEmail: string,
    staff: {
      name: string;
      email: string;
      password?: string;
    }
  ): Observable<StaffResponse> {
    return this.http.put<StaffResponse>(
      `${this.apiUrl}/staff/${encodeURIComponent(oldEmail)}`,
      staff,
      { headers: this.authHeaders() }
    );
  }

  // Deletes a staff account
  deleteStaff(email: string): Observable<StaffResponse> {
    return this.http.delete<StaffResponse>(
      `${this.apiUrl}/staff/${encodeURIComponent(email)}`,
      { headers: this.authHeaders() }
    );
  }


  // =====================================================
  // 8. STUDENT REGISTRATION METHODS
  // Handles new student account registration.
  // =====================================================

  // Retrieves available year levels and sections for registration
  getRegistrationOptions(): Observable<StudentGroupsResponse> {
    return this.http.get<StudentGroupsResponse>(
      `${this.apiUrl}/registration-options`
    );
  }

  // Sends new student registration information to Lumen
  registerStudent(student: {
    student_id: string;
    name: string;
    course: string;
    year_level_id: number;
    section_id: number;
    password: string;
  }): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/register`,
      student
    );
  }


  // =====================================================
  // 9. SECTION MANAGEMENT METHODS
  // Retrieves, adds, and updates library sections.
  // =====================================================

  // Retrieves all sections
  getSections(): Observable<Section[]> {
    return this.http.get<Section[]>(
      `${this.apiUrl}/sections`,
      { headers: this.authHeaders() }
    );
  }

  // Adds a new section under a selected year level
  addSection(section: {
    section_name: string;
    year_level_id: number;
  }): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/sections`,
      section,
      { headers: this.authHeaders() }
    );
  }

  // Updates a section's name or active/inactive status
  updateSection(
    id: number,
    section: {
      section_name: string;
      status: 'active' | 'inactive';
    }
  ): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/sections/${id}`,
      section,
      { headers: this.authHeaders() }
    );
  }

}
