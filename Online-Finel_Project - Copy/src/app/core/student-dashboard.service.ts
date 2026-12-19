import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environment/environment';


export interface MyCourse {
  enrollmentId: number;
  courseId: number;
  title: string;
  imageUrl: string | null;
  instructor: string;
  enrollmentDate: string | null;
  status: string;
  totalLessons: number;
  completedLessons: number;
  progressPercent: number;
  nextLessonId: number | null;
  nextLessonTitle: string | null;
}

@Injectable({ providedIn: 'root' })
export class StudentDashboardService {
  private readonly http = inject(HttpClient);

  getMyCourses(): Observable<MyCourse[]> {
    return this.http.get<MyCourse[]>(`${environment.apiUrl}/student/my-courses`);
  }
}