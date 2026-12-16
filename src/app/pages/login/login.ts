
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import {
  LibraryService,
  StudentGroupsResponse,
  StudentYearLevel
} from '../../services/library';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login implements OnInit {

  username = '';
  password = '';
  errorMessage = '';

  showRegistration = false;
  registrationLoading = false;

  registrationError = '';
  registrationSuccess = '';

  yearLevels: StudentYearLevel[] = [];

  registrationForm = {
    student_id: '',
    name: '',
    course: '',
    year_level_id: '',
    section_id: '',
    password: '',
    confirmPassword: ''
  };

  constructor(
    private libraryService: LibraryService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadRegistrationOptions();
  }

  onLogin(): void {
    console.log('LOGIN BUTTON CLICKED');

    this.errorMessage = '';
    this.cdr.markForCheck();

    this.libraryService.login(this.username, this.password).subscribe({
      next: (user) => {
        console.log('LOGIN RESPONSE:', user);

        this.errorMessage = '';

        if (user.role === 'admin') {
          this.router.navigate(['/admin-dashboard']);
        } else if (user.role === 'librarian') {
          this.router.navigate(['/librarian-dashboard']);
        } else if (user.role === 'student') {
          this.router.navigate(['/student-profile']);
        } else {
          this.errorMessage = 'Unrecognized account role.';
        }

        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('LOGIN ERROR:', error);

        this.errorMessage =
          error.error?.message || 'Login failed. Please try again.';

        this.cdr.markForCheck();
      }
    });
  }

  loadRegistrationOptions(): void {
    this.libraryService.getRegistrationOptions().subscribe({
      next: (response: StudentGroupsResponse) => {
        this.yearLevels = response.year_levels || [];
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('REGISTRATION OPTIONS ERROR:', error);
      }
    });
  }

  get availableSections() {
    const selectedYear = this.yearLevels.find(
      year => Number(year.id) === Number(this.registrationForm.year_level_id)
    );

    return selectedYear ? selectedYear.sections : [];
  }

  openRegistration(): void {
    this.showRegistration = true;
    this.registrationError = '';
    this.registrationSuccess = '';
  }

  backToLogin(): void {
    this.showRegistration = false;
    this.registrationError = '';
    this.registrationSuccess = '';
  }

  registerStudent(): void {
    this.registrationError = '';
    this.registrationSuccess = '';

    const form = this.registrationForm;

    if (
      !form.student_id.trim() ||
      !form.name.trim() ||
      !form.course.trim() ||
      !form.year_level_id ||
      !form.section_id ||
      !form.password
    ) {
      this.registrationError = 'Please complete all required fields.';
      this.cdr.markForCheck();
      return;
    }

    if (form.password.length < 8) {
      this.registrationError = 'Password must be at least 8 characters.';
      this.cdr.markForCheck();
      return;
    }

    if (form.password !== form.confirmPassword) {
      this.registrationError = 'Passwords do not match.';
      this.cdr.markForCheck();
      return;
    }

    this.registrationLoading = true;
    this.cdr.markForCheck();

    this.libraryService.registerStudent({
      student_id: form.student_id.trim(),
      name: form.name.trim(),
      course: form.course.trim(),
      year_level_id: Number(form.year_level_id),
      section_id: Number(form.section_id),
      password: form.password
    }).subscribe({
      next: (response) => {
        this.registrationLoading = false;
        this.registrationSuccess =
          response.message || 'Account created successfully.';

        this.username = form.student_id;
        this.password = '';

        this.registrationForm = {
          student_id: '',
          name: '',
          course: '',
          year_level_id: '',
          section_id: '',
          password: '',
          confirmPassword: ''
        };

        this.cdr.markForCheck();
      },
      error: (error) => {
        this.registrationLoading = false;
        this.registrationError =
          error.error?.message || 'Unable to create student account.';

        this.cdr.markForCheck();
      }
    });
  }

  onYearLevelChange(): void {
    this.registrationForm.section_id = '';
  }
}
