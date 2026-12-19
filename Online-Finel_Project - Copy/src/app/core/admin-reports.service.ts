import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environment/environment';

export interface EnrollmentRow {
  enrollmentId: number;
  enrollmentDate: string | null;
  feePaid: number | null;
  status: string | null;
  courseId: number | null;
  studentId: number | null;
}

export interface StudentRow {
  studentId: number;
  fullname: string;
  email: string;
  phone: string | null;
  createdAt: string | null;
}

@Injectable({ providedIn: 'root' })
export class AdminReportsService {
  private readonly http = inject(HttpClient);

  getEnrollments(): Observable<EnrollmentRow[]> {
    return this.http.get<EnrollmentRow[]>(`${environment.apiUrl}/Enrollment`);
  }

  getStudents(): Observable<StudentRow[]> {
    return this.http.get<StudentRow[]>(`${environment.apiUrl}/Student`);
  }
}