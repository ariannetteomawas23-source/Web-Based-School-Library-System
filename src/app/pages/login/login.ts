import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LibraryService } from '../../services/library';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  username = '';
  password = '';
  errorMessage = '';

  constructor(private libraryService: LibraryService, private router: Router) {}

  onLogin() {
    const user = this.libraryService.login(this.username, this.password);

    if (!user) {
      this.errorMessage = 'Invalid ID or password. Please try again.';
      return;
    }

    this.errorMessage = '';

    if (user.role === 'librarian') {
      this.router.navigate(['/librarian-dashboard']);
    } else {
      this.router.navigate(['/student-profile']);
    }
  }
}
