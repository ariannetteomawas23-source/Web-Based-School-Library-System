
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import {
  LibraryService,
  StudentGroupsResponse,
  StudentYearLevel
} from '../../services/library';

// Component settings.
@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login implements OnInit {

  // Login information.
  username = '';
  password = '';
  errorMessage = '';

  // Registration form visibility and loading state.
  showRegistration = false;
  registrationLoading = false;

  // Registration messages.
  registrationError = '';
  registrationSuccess = '';

  // Available year levels.
  yearLevels: StudentYearLevel[] = [];

  // Student registration fields.
  registrationForm = {
    student_id: '',
    name: '',
    course: '',
    year_level_id: '',
    section_id: '',
    password: '',
    confirmPassword: ''
  };

  // Injects the service and Angular tools.
  constructor(
    private libraryService: LibraryService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  // Loads registration options when the page opens.
  ngOnInit(): void {
    this.loadRegistrationOptions();
  }

  // Handles user login.
  onLogin(): void {
    console.log('LOGIN BUTTON CLICKED');

    this.errorMessage = '';
    this.cdr.markForCheck();

    // Sends login details to the backend.
    this.libraryService.login(this.username, this.password).subscribe({
      // Runs when login is successful.
      next: (user) => {
        console.log('LOGIN RESPONSE:', user);

        this.errorMessage = '';

        // Redirects users based on their account role.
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

      // Runs when login fails.
      error: (error) => {
        console.error('LOGIN ERROR:', error);

        this.errorMessage =
          error.error?.message || 'Login failed. Please try again.';

        this.cdr.markForCheck();
      }
    });
  }

  // Gets year levels and sections from the backend.
  loadRegistrationOptions(): void {
    this.libraryService.getRegistrationOptions().subscribe({
      next: (response: StudentGroupsResponse) => {
        this.yearLevels = response.year_levels || [];
        this.cdr.markForCheck();
      },

      // Handles errors when loading registration options.
      error: (error) => {
        console.error('REGISTRATION OPTIONS ERROR:', error);
      }
    });
  }

  // Gets the sections under the selected year level.
  get availableSections() {
    const selectedYear = this.yearLevels.find(
      year => Number(year.id) === Number(this.registrationForm.year_level_id)
    );

    return selectedYear ? selectedYear.sections : [];
  }

  // Opens the registration form.
  openRegistration(): void {
    this.showRegistration = true;
    this.registrationError = '';
    this.registrationSuccess = '';
  }

  // Returns to the login form.
  backToLogin(): void {
    this.showRegistration = false;
    this.registrationError = '';
    this.registrationSuccess = '';
  }

  // Handles student account registration.
  registerStudent(): void {
    this.registrationError = '';
    this.registrationSuccess = '';

    const form = this.registrationForm;

    // Checks if required fields are empty.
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

    // Checks if the password has at least 8 characters.
    if (form.password.length < 8) {
      this.registrationError = 'Password must be at least 8 characters.';
      this.cdr.markForCheck();
      return;
    }

    // Checks if both passwords match.
    if (form.password !== form.confirmPassword) {
      this.registrationError = 'Passwords do not match.';
      this.cdr.markForCheck();
      return;
    }

    this.registrationLoading = true;
    this.cdr.markForCheck();

    // Sends the registration details to the backend.
    this.libraryService.registerStudent({
      student_id: form.student_id.trim(),
      name: form.name.trim(),
      course: form.course.trim(),
      year_level_id: Number(form.year_level_id),
      section_id: Number(form.section_id),
      password: form.password
    }).subscribe({

      // Runs when the account is successfully created.
      next: (response) => {
        this.registrationLoading = false;
        this.registrationSuccess =
          response.message || 'Account created successfully.';

        this.username = form.student_id;
        this.password = '';

        // Clears the registration form.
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

      // Runs when registration fails.
      error: (error) => {
        this.registrationLoading = false;
        this.registrationError =
          error.error?.message || 'Unable to create student account.';

        this.cdr.markForCheck();
      }
    });
  }

  // Clears the section selection when the year level changes.
  onYearLevelChange(): void {
    this.registrationForm.section_id = '';
  }
}
