
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { Login } from './pages/login/login';
import { StudentProfile } from './pages/student-profile/student-profile';
import { LibrarianDashboard } from './pages/librarian-dashboard/librarian-dashboard';
import { AdminDashboard } from './pages/admin-dashboard/admin-dashboard';
import { AdminAttendance } from './pages/admin-attendance/admin-attendance';
import { AdminStudents } from './pages/admin-students/admin-students';
import { AdminStaff } from './pages/admin-staff/admin-staff';
import { AdminSections } from './pages/admin-sections/admin-sections';

const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'student-profile', component: StudentProfile },
  { path: 'librarian-dashboard', component: LibrarianDashboard },
  { path: 'admin-dashboard', component: AdminDashboard },
  { path: 'admin-attendance', component: AdminAttendance },
  { path: 'admin-students', component: AdminStudents },
  { path: 'admin-staff', component: AdminStaff },
  { path: 'admin-sections', component: AdminSections }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
