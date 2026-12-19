import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environment/environment';


export interface LearningLesson {
  lessonId: number;
  title: string;
  description: string | null;
  order: number;
  isCompleted: boolean;
  completedAt: string | null;
}


export interface CourseLearningData {
  courseId: number;
  courseTitle: string;
  enrollmentId: number;
  totalLessons: number;
  completedLessons: number;
  progressPercent: number;
  lessons: LearningLesson[];
}


export interface LessonMaterial {
  materialId: number;
  lessonId: number;
  title: string;
  materialUrl: string;
}

@Injectable({ providedIn: 'root' })
export class CourseLearningService {
  private readonly http = inject(HttpClient);

  getCourse(courseId: number): Observable<CourseLearningData> {
    return this.http.get<CourseLearningData>(`${environment.apiUrl}/learning/course/${courseId}`);
  }

  completeLesson(courseId: number, lessonId: number): Observable<CourseLearningData> {
    return this.http.post<CourseLearningData>(
      `${environment.apiUrl}/learning/course/${courseId}/lesson/${lessonId}/complete`,
      {},
    );
  }

  getMaterials(lessonId: number): Observable<LessonMaterial[]> {
    return this.http.get<LessonMaterial[]>(`${environment.apiUrl}/Materials/getbylesson/${lessonId}`);
  }
}