import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminCategoriesService, CategoryRow } from '../core/admin-categories.service';

@Component({
  selector: 'app-category-management',
  imports: [ReactiveFormsModule],
  styleUrl: './admin-shared.css',
  template: `
    <div class="toolbar">
      <input
        type="search"
        class="search"
        placeholder="Search categories..."
        [value]="search()"
        (input)="search.set($any($event.target).value)"
      />
      <button type="button" class="btn primary" (click)="openAdd()">+ Add Category</button>
    </div>

    @if (notice()) {
      <div class="msg success" role="status">{{ notice() }}</div>
    }
    @if (error()) {
      <div class="msg error" role="alert">{{ error() }}</div>
    }

    @if (showForm()) {
      <form class="form-card" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <h3>{{ editing() ? 'Edit Category' : 'Add Category' }}</h3>

        <div class="grid">
          <div class="field wide">
            <label for="name">Name</label>
            <input id="name" type="text" formControlName="categoryname" [class.invalid]="nameInvalid()" />
            @if (nameInvalid()) {
              <p class="field-error">Name is required (at least 2 characters).</p>
            }
          </div>

          <div class="field wide">
            <label for="desc">Description</label>
            <textarea id="desc" rows="3" formControlName="description"></textarea>
          </div>
        </div>

        <div class="form-actions">
          <button type="button" class="btn" (click)="closeForm()">Cancel</button>
          <button type="submit" class="btn primary" [disabled]="saving()">
            {{ saving() ? 'Saving...' : editing() ? 'Save Changes' : 'Add Category' }}
          </button>
        </div>
      </form>
    }

    <div class="table-card">
      @if (loading()) {
        <p class="empty">Loading categories...</p>
      } @else if (!filtered().length) {
        <p class="empty">No categories found.</p>
      } @else {
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th class="actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (c of filtered(); track c.categoryId) {
              <tr>
                <td class="title-cell">{{ c.categoryname }}</td>
                <td>{{ c.description || '—' }}</td>
                <td class="actions-col">
                  <button type="button" class="link" (click)="openEdit(c)">Edit</button>
                  <button type="button" class="link danger" (click)="remove(c)">Delete</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>
  `,
})
export class CategoryManagement {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly api = inject(AdminCategoriesService);

  protected readonly items = signal<CategoryRow[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly showForm = signal(false);
  protected readonly editing = signal<CategoryRow | null>(null);
  protected readonly search = signal('');

  protected readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    return q ? this.items().filter((c) => c.categoryname.toLowerCase().includes(q)) : this.items();
  });

  protected readonly form = this.fb.group({
    categoryname: ['', [Validators.required, Validators.minLength(2)]],
    description: [''],
  });

  constructor() {
    this.api.getAll().subscribe({
      next: (list) => {
        this.items.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load categories. Please try again.');
        this.loading.set(false);
      },
    });
  }

  protected nameInvalid(): boolean {
    const c = this.form.controls.categoryname;
    return c.invalid && (c.touched || c.dirty);
  }

  protected openAdd(): void {
    this.editing.set(null);
    this.form.reset({ categoryname: '', description: '' });
    this.clearMessages();
    this.showForm.set(true);
  }

  protected openEdit(c: CategoryRow): void {
    this.editing.set(c);
    this.form.reset({ categoryname: c.categoryname, description: c.description ?? '' });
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
      ? this.api.update(editing.categoryId, value)
      : this.api.create(value);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeForm();
        this.notice.set(editing ? 'Category updated.' : 'Category added.');
        this.reload();
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Could not save the category. Please try again.');
      },
    });
  }

  protected remove(c: CategoryRow): void {
    if (!globalThis.confirm(`Delete "${c.categoryname}"?`)) return;
    this.clearMessages();

    this.api.remove(c.categoryId).subscribe({
      next: () => {
        this.notice.set('Category deleted.');
        this.reload();
      },
      error: () =>
        this.error.set('Could not delete this category. It may still have courses assigned to it.'),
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