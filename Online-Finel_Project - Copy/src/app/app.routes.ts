import { adminGuard, authGuard } from './core/guards';
import { Routes } from '@angular/router';

import { Layout } from './layout/layout';
import { Index } from './index/index';
import { AllCourses } from './all-courses/all-courses';
import { CourseDetails } from './course-details/course-details';
import { Enrollment } from './enrollment/enrollment';
import { MyCourses } from './my-courses/my-courses';
import { CourseLearning } from './course-learning/course-learning';
import { Login } from './auth/login/login';
import { Signup } from './auth/signup/signup';
import { AdminLogin } from './auth/admin-login/admin-login';
import { AdminDashboard } from './admin-dashboard/admin-dashboard';

export const routes: Routes = [
  // Pages that share the navbar + footer
  {
    path: '',
    component: Layout,
    children: [
      { path: '', component: Index },
      { path: 'courses', component: AllCourses },
      { path: 'courses/:id', component: CourseDetails },

      // Logged-in students only
      { path: 'enroll/:id', component: Enrollment, canActivate: [authGuard] },
      { path: 'my-courses', component: MyCourses, canActivate: [authGuard] },
      // Enrolled students only (not enrolled -> redirected to the course details page)
      { path: 'learn/:id', component: CourseLearning, canActivate: [authGuard] },
    ],
  },

  // Full-screen auth pages
  { path: 'login', component: Login },
  { path: 'signup', component: Signup },
  { path: 'admin-login', component: AdminLogin },

  // Admin area (placeholder until the admin pages are built)
  { path: 'admin', component: AdminDashboard, canActivate: [adminGuard] },

  { path: '**', redirectTo: '' },

  { path: 'learn/:id', component: CourseLearning, canActivate: [authGuard] },
];
