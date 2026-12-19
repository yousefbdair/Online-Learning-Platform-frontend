import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminInstructorsService, InstructorRow } from '../core/admin-instructors.service';

type FieldName = 'fullname' | 'email';

@Component({
  selector: 'app-instructor-management',
  imports: [ReactiveFormsModule],
  styleUrl: './admin-shared.css',
  template: `
    <div class="toolbar">
      <input
        type="search"
        class="search"
        placeholder="Search instructors..."
        [value]="search()"
        (input)="search.set($any($event.target).value)"
      />
      <button type="button" class="btn primary" (click)="openAdd()">+ Add Instructor</button>
    </div>

    @if (notice()) {
      <div class="msg success" role="status">{{ notice() }}</div>
    }
    @if (error()) {
      <div class="msg error" role="alert">{{ error() }}</div>
    }

    @if (showForm()) {
      <form class="form-card" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <h3>{{ editing() ? 'Edit Instructor' : 'Add Instructor' }}</h3>

        <div class="grid">
          <div class="field">
            <label for="fullname">Full name</label>
            <input id="fullname" type="text" formControlName="fullname" [class.invalid]="invalid('fullname')" />
            @if (invalid('fullname')) {
              <p class="field-error">Full name is required (at least 3 characters).</p>
            }
          </div>

          <div class="field">
            <label for="email">Email</label>
            <input id="email" type="email" formControlName="email" [class.invalid]="invalid('email')" />
            @if (invalid('email')) {
              <p class="field-error">Enter a valid email address.</p>
            }
          </div>

          <div class="field wide">
            <label for="bio">Bio</label>
            <textarea id="bio" rows="3" formControlName="bio"></textarea>
          </div>
        </div>

        <div class="form-actions">
          <button type="button" class="btn" (click)="closeForm()">Cancel</button>
          <button type="submit" class="btn primary" [disabled]="saving()">
            {{ saving() ? 'Saving...' : editing() ? 'Save Changes' : 'Add Instructor' }}
          </button>
        </div>
      </form>
    }

    <div class="table-card">
      @if (loading()) {
        <p class="empty">Loading instructors...</p>
      } @else if (!filtered().length) {
        <p class="empty">No instructors found.</p>
      } @else {
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Bio</th>
              <th class="actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (i of filtered(); track i.instructorId) {
              <tr>
                <td class="title-cell">{{ i.fullname }}</td>
                <td>{{ i.email }}</td>
                <td>{{ i.bio || '—' }}</td>
                <td class="actions-col">
                  <button type="button" class="link" (click)="openEdit(i)">Edit</button>
                  <button type="button" class="link danger" (click)="remove(i)">Delete</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>
  `,
})
export class InstructorManagement {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly api = inject(AdminInstructorsService);

  protected readonly items = signal<InstructorRow[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly showForm = signal(false);
  protected readonly editing = signal<InstructorRow | null>(null);
  protected readonly search = signal('');

  protected readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    return q
      ? this.items().filter(
          (i) => i.fullname.toLowerCase().includes(q) || i.email.toLowerCase().includes(q),
        )
      : this.items();
  });

  protected readonly form = this.fb.group({
    fullname: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    bio: [''],
  });

  constructor() {
    this.api.getAll().subscribe({
      next: (list) => {
        this.items.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load instructors. Please try again.');
        this.loading.set(false);
      },
    });
  }

  protected invalid(name: FieldName): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  protected openAdd(): void {
    this.editing.set(null);
    this.form.reset({ fullname: '', email: '', bio: '' });
    this.clearMessages();
    this.showForm.set(true);
  }

  protected openEdit(i: InstructorRow): void {
    this.editing.set(i);
    this.form.reset({ fullname: i.fullname, email: i.email, bio: i.bio ?? '' });
    this.clearMessages();
    this.showForm.set(true);
  }

  protected closeForm(): void {
    this.showForm.set(false);
    this.editing.set(null);
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.clearMessages();
    this.saving.set(true);

    const value = this.form.getRawValue();
    const editing = this.editing();
    const request = editing
      ? this.api.update(editing.instructorId, value)
      : this.api.create(value);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeForm();
        this.notice.set(editing ? 'Instructor updated.' : 'Instructor added.');
        this.reload();
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Could not save the instructor. Please try again.');
      },
    });
  }

  protected remove(i: InstructorRow): void {
    if (!globalThis.confirm(`Delete "${i.fullname}"?`)) return;
    this.clearMessages();

    this.api.remove(i.instructorId).subscribe({
      next: () => {
        this.notice.set('Instructor deleted.');
        this.reload();
      },
      error: () =>
        this.error.set('Could not delete this instructor. They may still be assigned to courses.'),
    });
  }

  private reload(): void {
    this.api.getAll().subscribe({
      next: (list) => this.items.set(list),
      error: () => this.error.set('Could not refresh the list.'),
    });
  }

  private clearMessages(): void {
    this.notice.set('');
    this.error.set('');
  }
}