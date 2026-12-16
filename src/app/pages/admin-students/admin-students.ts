
import {
  Component,
  OnInit,
  Inject,
  PLATFORM_ID,
  ChangeDetectorRef
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';

import {
  LibraryService,
  UserAccount,
  Student
} from '../../services/library';

@Component({
  selector: 'app-admin-students',
  standalone: false,
  templateUrl: './admin-students.html',
  styleUrl: './admin-students.css'
})
export class AdminStudents implements OnInit {

  admin!: UserAccount;

  students: Student[] = [];
  yearLevels: any[] = [];

  selectedYearLevel = '';
  selectedSection = '';

  currentPage = 1;
  lastPage = 1;
  totalStudents = 0;

  loading = false;
  errorMessage = '';

  // EDIT STUDENT VARIABLES
  editingStudent: Student | null = null;

  editName = '';
  editCourse = '';
  editYearLevel = '';
  editSectionId: number | null = null;

  editLoading = false;

  constructor(
    private libraryService: LibraryService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const currentUser = this.libraryService.getCurrentUser();

    if (!currentUser || currentUser.role !== 'admin') {
      this.router.navigate(['/login']);
      return;
    }

    this.admin = currentUser;

    this.loadYearLevels();
    this.loadStudents();
  }

  get selectedYearSections(): any[] {
    const selected = this.yearLevels.find(
      year => Number(year.id) === Number(this.selectedYearLevel)
    );

    return selected ? selected.sections : [];
  }

  get editYearSections(): any[] {
    const selected = this.yearLevels.find(
      year => Number(year.id) === Number(this.editYearLevel)
    );

    return selected ? selected.sections : [];
  }

  loadYearLevels(): void {
    this.libraryService.getStudentGroups().subscribe({
      next: (response) => {
        this.yearLevels = response.year_levels || [];

        console.log('YEAR LEVELS LOADED:', this.yearLevels);

        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('YEAR LEVEL ERROR:', error);
        this.errorMessage = 'Unable to load year levels and sections.';
        this.cdr.detectChanges();
      }
    });
  }

  loadStudents(page: number = 1): void {
    this.loading = true;
    this.errorMessage = '';

    this.cdr.detectChanges();

    console.log('Loading students with filters:', {
      page,
      year_level: this.selectedYearLevel,
      section: this.selectedSection
    });

    this.libraryService.getStudents(
      page,
      10,
      this.selectedYearLevel,
      this.selectedSection
    ).subscribe({
      next: (response) => {
        console.log('STUDENTS API RESPONSE:', response);

        this.students = response.data || [];
        this.currentPage = response.current_page || 1;
        this.lastPage = response.last_page || 1;
        this.totalStudents = response.total || 0;

        this.loading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('STUDENT API ERROR:', error);

        this.errorMessage = 'Unable to load student records.';
        this.students = [];
        this.totalStudents = 0;
        this.loading = false;

        this.cdr.detectChanges();
      }
    });
  }

  // OPEN EDIT FORM
  openEditStudent(student: Student): void {
    this.editingStudent = student;

    this.editName = student.name;
    this.editCourse = student.course;

    const year = this.yearLevels.find(
      item => item.year_name === student.year_level
    );

    this.editYearLevel = year ? String(year.id) : '';
    this.editSectionId = null;

    if (year) {
      const section = year.sections.find(
        (item: any) => item.section_name === student.section
      );

      this.editSectionId = section ? Number(section.id) : null;
    }

    this.errorMessage = '';
    this.cdr.detectChanges();
  }

  // CHANGE YEAR LEVEL IN EDIT FORM
  onEditYearLevelChange(): void {
    this.editSectionId = null;
    this.cdr.detectChanges();
  }

  // CLOSE EDIT FORM
  closeEditStudent(): void {
    if (this.editLoading) {
      return;
    }

    this.editingStudent = null;
    this.editName = '';
    this.editCourse = '';
    this.editYearLevel = '';
    this.editSectionId = null;

    this.cdr.detectChanges();
  }

  // SAVE STUDENT CHANGES
  saveStudentChanges(): void {
    if (!this.editingStudent) {
      return;
    }

    if (
      !this.editName.trim() ||
      !this.editCourse.trim() ||
      !this.editYearLevel ||
      !this.editSectionId
    ) {
      alert('Please complete all student information.');
      return;
    }

    this.editLoading = true;
    this.errorMessage = '';

    this.cdr.detectChanges();

    this.libraryService.updateStudent(
      this.editingStudent.student_id,
      {
        name: this.editName.trim(),
        course: this.editCourse.trim(),
        section_id: Number(this.editSectionId)
      }
    ).subscribe({
      next: (response) => {
        alert(response.message || 'Student information updated successfully.');

        this.editLoading = false;
        this.editingStudent = null;

        this.editName = '';
        this.editCourse = '';
        this.editYearLevel = '';
        this.editSectionId = null;

        this.loadStudents(this.currentPage);

        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('UPDATE STUDENT ERROR:', error);

        this.editLoading = false;
        this.errorMessage =
          error.error?.message || 'Unable to update student information.';

        this.cdr.detectChanges();
      }
    });
  }

  applyFilters(): void {
    this.currentPage = 1;
    this.loadStudents(1);
  }

  onYearLevelChange(): void {
    this.selectedSection = '';
    this.applyFilters();
  }

  onSectionChange(): void {
    this.applyFilters();
  }

  previousPage(): void {
    if (this.currentPage > 1 && !this.loading) {
      this.loadStudents(this.currentPage - 1);
    }
  }

  nextPage(): void {
    if (this.currentPage < this.lastPage && !this.loading) {
      this.loadStudents(this.currentPage + 1);
    }
  }

  goBack(): void {
    this.router.navigate(['/admin-dashboard']);
  }

}
