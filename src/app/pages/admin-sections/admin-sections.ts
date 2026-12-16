
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { LibraryService, Section, StudentGroupsResponse } from '../../services/library';

@Component({
  selector: 'app-admin-sections',
  standalone: false,
  templateUrl: './admin-sections.html',
  styleUrl: './admin-sections.css'
})
export class AdminSections implements OnInit {

  sections: Section[] = [];
  yearLevels: any[] = [];

  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  showForm = false;
  editingSectionId: number | null = null;

  sectionForm = {
    section_name: '',
    year_level_id: 0,
    status: 'active' as 'active' | 'inactive'
  };

  constructor(
    private libraryService: LibraryService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadSections();
    this.loadYearLevels();
  }

  loadSections(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.libraryService.getSections().subscribe({
      next: (data) => {
        this.sections = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('SECTIONS ERROR:', error);
        this.errorMessage = error.error?.message || 'Failed to load sections.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  loadYearLevels(): void {
    this.libraryService.getStudentGroups().subscribe({
      next: (response: StudentGroupsResponse) => {
        this.yearLevels = response.year_levels || [];
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('YEAR LEVELS ERROR:', error);
        this.errorMessage = 'Failed to load year levels.';
        this.cdr.markForCheck();
      }
    });
  }

  openAddForm(): void {
    this.editingSectionId = null;

    this.sectionForm = {
      section_name: '',
      year_level_id: 0,
      status: 'active'
    };

    this.showForm = true;
    this.successMessage = '';
    this.errorMessage = '';
  }

  openEditForm(section: Section): void {
    this.editingSectionId = section.id;

    this.sectionForm = {
      section_name: section.section_name,
      year_level_id: section.year_level_id,
      status: section.status
    };

    this.showForm = true;
    this.successMessage = '';
    this.errorMessage = '';
  }

  closeForm(): void {
    this.showForm = false;
    this.editingSectionId = null;
  }

  saveSection(): void {
    const sectionName = this.sectionForm.section_name.trim();

    if (!sectionName) {
      this.errorMessage = 'Please enter a section name.';
      return;
    }

    if (!this.sectionForm.year_level_id) {
      this.errorMessage = 'Please select a year level.';
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const handleSuccess = (message: string) => {
      this.saving = false;
      this.showForm = false;
      this.successMessage = message;
      this.cdr.markForCheck();
      this.loadSections();
    };

    const handleError = (error: any, message: string) => {
      this.saving = false;
      this.errorMessage = error.error?.message || message;
      this.cdr.markForCheck();
    };

    if (this.editingSectionId !== null) {
      this.libraryService.updateSection(this.editingSectionId, {
        section_name: sectionName,
        status: this.sectionForm.status
      }).subscribe({
        next: () => handleSuccess('Section updated successfully.'),
        error: (error) => handleError(error, 'Failed to update section.')
      });
    } else {
      this.libraryService.addSection({
        section_name: sectionName,
        year_level_id: this.sectionForm.year_level_id
      }).subscribe({
        next: () => handleSuccess('Section added successfully.'),
        error: (error) => handleError(error, 'Failed to add section.')
      });
    }
  }

  toggleStatus(section: Section): void {
    const newStatus = section.status === 'active' ? 'inactive' : 'active';

    this.libraryService.updateSection(section.id, {
      section_name: section.section_name,
      status: newStatus
    }).subscribe({
      next: () => {
        this.successMessage = `Section ${newStatus} successfully.`;
        this.cdr.markForCheck();
        this.loadSections();
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to update section status.';
        this.cdr.markForCheck();
      }
    });
  }

  getActiveCount(): number {
    return this.sections.filter(
      section => section.status === 'active'
    ).length;
  }

  goBack(): void {
    this.router.navigate(['/admin-dashboard']);
  }
}
