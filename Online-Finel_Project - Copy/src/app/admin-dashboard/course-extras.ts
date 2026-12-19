import { Component, computed, effect, inject, input, output, signal, untracked } from '@angular/core';
import { forkJoin } from 'rxjs';
import { AdminCourse } from '../core/admin-courses.service';
import {
  AdminCourseExtrasService,
  CourseInstructorRow,
  ObjectiveRow,
  PrerequisiteRow,
} from '../core/admin-course-extras.service';
import { AdminInstructorsService, InstructorRow } from '../core/admin-instructors.service';

type Tab = 'instructors' | 'objectives' | 'prerequisites';

@Component({
  selector: 'app-course-extras',
  styleUrl: './admin-shared.css',
  template: `
    <div class="form-card">
      <div class="panel-head">
        <h3>Manage: {{ course().title }}</h3>
        <button type="button" class="btn" (click)="closed.emit()">Close</button>
      </div>

      <div class="tabs">
        <button type="button" class="tab" [class.active]="tab() === 'instructors'" (click)="setTab('instructors')">
          Instructors
        </button>
        <button type="button" class="tab" [class.active]="tab() === 'objectives'" (click)="setTab('objectives')">
          Objectives
        </button>
        <button type="button" class="tab" [class.active]="tab() === 'prerequisites'" (click)="setTab('prerequisites')">
          Prerequisites
        </button>
      </div>

      @if (notice()) {
        <div class="msg success" role="status">{{ notice() }}</div>
      }
      @if (error()) {
        <div class="msg error" role="alert">{{ error() }}</div>
      }

      @if (loading()) {
        <p class="empty">Loading...</p>
      } @else if (tab() === 'instructors') {
        <p class="hint">Instructors assigned to this course.</p>

        @if (linked().length) {
          <ul class="item-list">
            @for (i of linked(); track i.instructorId) {
              <li>
                <span>{{ i.fullname }} <small>{{ i.email }}</small></span>
                <button type="button" class="link danger" (click)="unlink(i)">Remove</button>
              </li>
            }
          </ul>
        } @else {
          <p class="empty">No instructor assigned yet.</p>
        }

        <div class="inline-form">
          <select class="select" #pick>
            <option value="">Select an instructor...</option>
            @for (i of available(); track i.instructorId) {
              <option [value]="i.instructorId">{{ i.fullname }}</option>
            }
          </select>
          <button type="button" class="btn primary" [disabled]="busy()" (click)="link(pick.value); pick.value = ''">
            Assign
          </button>
        </div>
      } @else {
        <p class="hint">
          {{ tab() === 'objectives' ? 'What students will learn in this course.' : 'What students should know before starting.' }}
        </p>

        @if (textItems().length) {
          <ul class="item-list">
            @for (t of textItems(); track t.id) {
              <li>
                <span>{{ t.text }}</span>
                <button type="button" class="link danger" (click)="removeText(t.id)">Delete</button>
              </li>
            }
          </ul>
        } @else {
          <p class="empty">Nothing added yet.</p>
        }

        <div class="inline-form">
          <input
            #text
            type="text"
            class="search"
            [placeholder]="tab() === 'objectives' ? 'Add an objective...' : 'Add a prerequisite...'"
            (keydown.enter)="addText(text.value); text.value = ''"
          />
          <button type="button" class="btn primary" [disabled]="busy()" (click)="addText(text.value); text.value = ''">
            Add
          </button>
        </div>
      }
    </div>
  `,
})
export class CourseExtras {
  private readonly extras = inject(AdminCourseExtrasService);
  private readonly instructorsApi = inject(AdminInstructorsService);

  readonly course = input.required<AdminCourse>();
  readonly closed = output<void>();

  protected readonly tab = signal<Tab>('instructors');
  protected readonly loading = signal(true);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');

  private readonly allInstructors = signal<InstructorRow[]>([]);
  private readonly links = signal<CourseInstructorRow[]>([]);
  private readonly objectives = signal<ObjectiveRow[]>([]);
  private readonly prerequisites = signal<PrerequisiteRow[]>([]);

  /** المدرّسين المربوطين بالكورس (مع بياناتهم) */
  protected readonly linked = computed(() => {
    const ids = new Set(this.links().map((l) => l.instructorId));
    return this.allInstructors().filter((i) => ids.has(i.instructorId));
  });

  /** المدرّسين اللي لسه ما انربطوا */
  protected readonly available = computed(() => {
    const ids = new Set(this.links().map((l) => l.instructorId));
    return this.allInstructors().filter((i) => !ids.has(i.instructorId));
  });

  /** الأهداف أو المتطلبات حسب التبويب */
  protected readonly textItems = computed(() =>
    this.tab() === 'objectives'
      ? this.objectives().map((o) => ({ id: o.objectiveId, text: o.objectiveText }))
      : this.prerequisites().map((p) => ({ id: p.prerequisiteId, text: p.prerequisiteText })),
  );

  constructor() {
    // لما يتغيّر الكورس، بنحمّل بياناته من جديد
    effect(() => {
      const id = this.course().courseId;
      untracked(() => this.load(id));
    });
  }

  protected setTab(tab: Tab): void {
    this.tab.set(tab);
    this.clearMessages();
  }

  protected link(value: string): void {
    const instructorId = Number(value);
    if (!instructorId) return;

    this.run(
      this.extras.link(this.course().courseId, instructorId),
      'Instructor assigned.',
      'Could not assign the instructor.',
    );
  }

  protected unlink(i: InstructorRow): void {
    this.run(
      this.extras.unlink(this.course().courseId, i.instructorId),
      'Instructor removed.',
      'Could not remove the instructor.',
    );
  }

  protected addText(value: string): void {
    const text = value.trim();
    if (!text) return;
    const courseId = this.course().courseId;

    this.run(
      this.tab() === 'objectives'
        ? this.extras.addObjective(courseId, text)
        : this.extras.addPrerequisite(courseId, text),
      'Added.',
      'Could not add the item.',
    );
  }

  protected removeText(id: number): void {
    this.run(
      this.tab() === 'objectives'
        ? this.extras.removeObjective(id)
        : this.extras.removePrerequisite(id),
      'Deleted.',
      'Could not delete the item.',
    );
  }

  /** ينفّذ العملية، وبعدها يعيد تحميل بيانات الكورس */
  private run(request: ReturnType<AdminCourseExtrasService['link']>, ok: string, fail: string): void {
    this.clearMessages();
    this.busy.set(true);

    request.subscribe({
      next: () => {
        this.busy.set(false);
        this.notice.set(ok);
        this.load(this.course().courseId, false);
      },
      error: () => {
        this.busy.set(false);
        this.error.set(fail);
      },
    });
  }

  private load(courseId: number, showLoading = true): void {
    if (showLoading) this.loading.set(true);

    forkJoin({
      instructors: this.instructorsApi.getAll(),
      links: this.extras.getLinks(courseId),
      objectives: this.extras.getObjectives(courseId),
      prerequisites: this.extras.getPrerequisites(courseId),
    }).subscribe({
      next: (d) => {
        this.allInstructors.set(d.instructors);
        this.links.set(d.links);
        this.objectives.set(d.objectives);
        this.prerequisites.set(d.prerequisites);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load course details.');
        this.loading.set(false);
      },
    });
  }

  private clearMessages(): void {
    this.notice.set('');
    this.error.set('');
  }
}