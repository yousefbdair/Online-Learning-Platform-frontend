import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AllCourses } from './all-courses';

describe('AllCourses', () => {
  let component: AllCourses;
  let fixture: ComponentFixture<AllCourses>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AllCourses],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(AllCourses);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
