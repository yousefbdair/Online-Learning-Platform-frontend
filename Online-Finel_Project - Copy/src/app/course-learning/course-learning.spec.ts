import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CourseLearning } from './course-learning';

describe('CourseLearning', () => {
  let component: CourseLearning;
  let fixture: ComponentFixture<CourseLearning>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CourseLearning],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CourseLearning);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
