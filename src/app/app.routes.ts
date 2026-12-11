import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { StudentProfile } from './pages/student-profile/student-profile';
import { LibrarianDashboard } from './pages/librarian-dashboard/librarian-dashboard';


export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'student-profile', component: StudentProfile },
  { path: 'librarian-dashboard', component: LibrarianDashboard }
];

