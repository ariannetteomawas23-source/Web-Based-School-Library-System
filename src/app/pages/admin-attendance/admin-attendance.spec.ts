import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminAttendance } from './admin-attendance';

describe('AdminAttendance', () => {
  let component: AdminAttendance;
  let fixture: ComponentFixture<AdminAttendance>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AdminAttendance],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminAttendance);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
