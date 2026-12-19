import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CourseCard } from './course-card';
import { CourseView } from '../../core/models';

const sample: CourseView = {
  id: 1,
  title: 'Sample Course',
  description: 'Description',
  image: '/img/course_img1.jpg',
  categoryId: 1,
  instructorId: 1,
  price: 10,
  duration: '1 week',
  objectives: [],
  prerequisites: [],
  lessons: [],
  published: true,
  featured: false,
  createdAt: '2026-01-01',
  categoryName: 'Web Development',
  instructorName: 'Sarah Johnson',
};

describe('CourseCard', () => {
  let fixture: ComponentFixture<CourseCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CourseCard],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CourseCard);
    fixture.componentRef.setInput('course', sample);
    await fixture.whenStable();
  });

  it('should create and show the course title, instructor and price', () => {
    expect(fixture.componentInstance).toBeTruthy();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Sample Course');
    expect(text).toContain('Sarah Johnson');
    expect(text).toContain('$10.00');
  });
});
