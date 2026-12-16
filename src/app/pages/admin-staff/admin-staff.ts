import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { LibraryService, Staff } from '../../services/library';


@Component({
  selector: 'app-admin-staff',
  standalone: false,
  templateUrl: './admin-staff.html',
  styleUrl: './admin-staff.css'
})
export class AdminStaff implements OnInit {

  staffList: Staff[] = [];

  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  showForm = false;
  isEditing = false;

  oldEmail = '';

  staffForm = {
    name: '',
    email: '',
    password: ''
  };

 constructor(
  private libraryService: LibraryService,
  private router: Router,
  private cdr: ChangeDetectorRef
) {}

  ngOnInit(): void {
    const user = this.libraryService.getCurrentUser();

    if (!user || user.role !== 'admin') {
      this.router.navigate(['/login']);
      return;
    }

    this.loadStaff();
  }

  // LOAD STAFF ACCOUNTS
  loadStaff(): void {
  this.loading = true;
  this.errorMessage = '';
  this.cdr.detectChanges();

  this.libraryService.getStaff().subscribe({
    next: (staff) => {
      this.staffList = staff;
      this.loading = false;
      this.cdr.detectChanges();
    },
    error: (error) => {
      console.error('Staff loading error:', error);

      this.loading = false;
      this.errorMessage =
        error.error?.message || 'Unable to load staff accounts.';

      this.cdr.detectChanges();
    }
  });
}

  // OPEN ADD FORM
  openAddForm(): void {
    this.resetForm();
    this.isEditing = false;
    this.showForm = true;
  }

  // OPEN EDIT FORM
  editStaff(staff: Staff): void {
    this.staffForm = {
      name: staff.name,
      email: staff.email,
      password: ''
    };

    this.oldEmail = staff.email;
    this.isEditing = true;
    this.showForm = true;

    this.errorMessage = '';
    this.successMessage = '';
  }

  // SAVE STAFF
  saveStaff(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (
      !this.staffForm.name.trim() ||
      !this.staffForm.email.trim()
    ) {
      this.errorMessage = 'Please enter the staff name and email.';
      return;
    }

    if (!this.isEditing && !this.staffForm.password) {
      this.errorMessage = 'Please enter a password.';
      return;
    }

    if (
      this.staffForm.password &&
      this.staffForm.password.length < 8
    ) {
      this.errorMessage = 'Password must be at least 8 characters.';
      return;
    }

    this.saving = true;

    const staffData = {
      name: this.staffForm.name.trim(),
      email: this.staffForm.email.trim(),
      password: this.staffForm.password
    };

    if (this.isEditing) {

      const updateData: {
        name: string;
        email: string;
        password?: string;
      } = {
        name: staffData.name,
        email: staffData.email
      };

      if (staffData.password) {
        updateData.password = staffData.password;
      }

      this.libraryService.updateStaff(
        this.oldEmail,
        updateData
      ).subscribe({
        next: (response) => {
          this.saving = false;
          this.showForm = false;
          this.successMessage =
            response.message || 'Librarian updated successfully.';

          this.loadStaff();
        },
        error: (error) => {
          this.saving = false;
          this.errorMessage =
            error.error?.message || 'Unable to update librarian.';
        }
      });

    } else {

      this.libraryService.addStaff(staffData).subscribe({
        next: (response) => {
          this.saving = false;
          this.showForm = false;
          this.successMessage =
            response.message || 'Librarian added successfully.';

          this.loadStaff();
        },
        error: (error) => {
          this.saving = false;
          this.errorMessage =
            error.error?.message || 'Unable to add librarian.';
        }
      });

    }
  }

  // DELETE STAFF
  deleteStaff(staff: Staff): void {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${staff.name}?`
    );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.libraryService.deleteStaff(staff.email).subscribe({
      next: (response) => {
        this.successMessage =
          response.message || 'Librarian deleted successfully.';

        this.loadStaff();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to delete librarian.';
      }
    });
  }

  // CLOSE FORM
  cancelForm(): void {
    this.showForm = false;
    this.resetForm();
  }

  // RESET FORM
  resetForm(): void {
    this.staffForm = {
      name: '',
      email: '',
      password: ''
    };

    this.oldEmail = '';
    this.errorMessage = '';
  }

  // RETURN TO ADMIN DASHBOARD
  goBack(): void {
    this.router.navigate(['/admin-dashboard']);
  }

}
