import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  standalone: false,
})
export class App {
  protected readonly title = signal('lib_system');
}
