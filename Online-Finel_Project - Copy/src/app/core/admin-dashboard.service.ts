import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environment/environment';


export interface AdminStats {
  totalCourses: number;
  totalStudents: number;
  totalEnrollments: number;
  totalInstructors: number;
}


export interface RecentEnrollment {
  studentName: string;
  courseTitle: string;
  enrollmentDate: string | null;
  status: string;
}


export interface PopularCourse {
  courseId: number;
  title: string;
  enrollCount: number;
}

@Injectable({ providedIn: 'root' })
export class AdminDashboardService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/admin/dashboard`;

  getStats(): Observable<AdminStats> {
    return this.http.get<AdminStats>(`${this.base}/stats`);
  }

  getRecentEnrollments(): Observable<RecentEnrollment[]> {
    return this.http.get<RecentEnrollment[]>(`${this.base}/recent-enrollments`);
  }

  getPopularCourses(): Observable<PopularCourse[]> {
    return this.http.get<PopularCourse[]>(`${this.base}/popular-courses`);
  }
}