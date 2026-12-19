import { Component } from '@angular/core';

import { Home } from '../home/home';
import { Categories } from '../categories/categories';
import { Courses } from '../courses/courses';
import { RecentCourses } from '../recent-courses/recent-courses';
import { About } from '../about/about';

/** Home page content. The navbar and footer now come from the shared Layout. */
@Component({
  selector: 'app-index',
  standalone: true,
  imports: [Home, Categories, Courses, RecentCourses, About],
  templateUrl: './index.html',
  styleUrl: './index.css',
})
export class Index {}
