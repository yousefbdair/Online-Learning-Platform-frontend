import { Component, afterNextRender, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  constructor() {
    const auth = inject(AuthService);
    // Restore the saved login after the first render, so the server-rendered HTML
    // (always "logged out") still matches during hydration.
    afterNextRender(() => auth.restore());
  }
}
