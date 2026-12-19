import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environment/environment';

export interface ObjectiveRow {
  objectiveId: number;
  courseId: number;
  objectiveText: string;
}

export interface PrerequisiteRow {
  prerequisiteId: number;
  courseId: number;
  prerequisiteText: string;
}

export interface CourseInstructorRow {
  courseId: number;
  instructorId: number;
}

@Injectable({ providedIn: 'root' })
export class AdminCourseExtrasService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  /* ---------- المدرّسين ---------- */
  getLinks(courseId: number): Observable<CourseInstructorRow[]> {
    return this.http.get<CourseInstructorRow[]>(`${this.api}/CourseInstructor/course/${courseId}`);
  }

  link(courseId: number, instructorId: number): Observable<unknown> {
    return this.http.post(`${this.api}/CourseInstructor`, { courseId, instructorId });
  }

  unlink(courseId: number, instructorId: number): Observable<unknown> {
    return this.http.delete(`${this.api}/CourseInstructor/${courseId}/${instructorId}`);
  }

  /* ---------- الأهداف ---------- */
  getObjectives(courseId: number): Observable<ObjectiveRow[]> {
    return this.http.get<ObjectiveRow[]>(`${this.api}/CourseObjective/course/${courseId}`);
  }

  addObjective(courseId: number, text: string): Observable<unknown> {
    return this.http.post(`${this.api}/CourseObjective`, {
      objectiveId: 0,
      courseId,
      objectiveText: text.trim(),
    });
  }

  removeObjective(id: number): Observable<unknown> {
    return this.http.delete(`${this.api}/CourseObjective/${id}`);
  }

  /* ---------- المتطلبات السابقة ---------- */
  getPrerequisites(courseId: number): Observable<PrerequisiteRow[]> {
    return this.http.get<PrerequisiteRow[]>(`${this.api}/CoursePrerequisites/course/${courseId}`);
  }

  addPrerequisite(courseId: number, text: string): Observable<unknown> {
    return this.http.post(`${this.api}/CoursePrerequisites`, {
      prerequisiteId: 0,
      courseId,
      prerequisiteText: text.trim(),
    });
  }

  removePrerequisite(id: number): Observable<unknown> {
    return this.http.delete(`${this.api}/CoursePrerequisites/${id}`);
  }
}