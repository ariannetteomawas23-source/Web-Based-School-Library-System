
import {
  NgModule,
  provideZonelessChangeDetection,
} from '@angular/core';
import { BrowserModule, provideClientHydration } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';
import { AppRoutingModule } from './app-routing-module';

import { App } from './app';
import { Login } from './pages/login/login';
import { StudentProfile } from './pages/student-profile/student-profile';
import { LibrarianDashboard } from './pages/librarian-dashboard/librarian-dashboard';
import { AdminDashboard } from './pages/admin-dashboard/admin-dashboard';
import { AdminAttendance } from './pages/admin-attendance/admin-attendance';
import { AdminStudents } from './pages/admin-students/admin-students';
import { AdminStaff } from './pages/admin-staff/admin-staff';
import { AdminSections } from './pages/admin-sections/admin-sections';

@NgModule({
  declarations: [
    App,
    Login,
    StudentProfile,
    LibrarianDashboard,
    AdminDashboard,
    AdminAttendance,
    AdminStudents,
    AdminStaff,
    AdminSections,
  ],
  imports: [BrowserModule, FormsModule, AppRoutingModule],
  providers: [
    provideZonelessChangeDetection(),
    provideHttpClient(),
    provideClientHydration(),
  ],
  bootstrap: [App],
})
export class AppModule {}
