import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  query = '';

  /** Sends the search term to the Courses page, which filters by title. */
  search(): void {
    const term = this.query.trim();
    this.router.navigate(['/courses'], { queryParams: term ? { search: term } : {} });
  }
}
