import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { TaskDetailResponse } from '../models/task.model';
import { TaskService } from '../services/task.service';
import { TodayPage } from './today.page';

describe('TodayPage', () => {
  let component: TodayPage;
  let fixture: ComponentFixture<TodayPage>;
  let todayTasks$: BehaviorSubject<TaskDetailResponse[]>;
  let loadTodayTasks: jasmine.Spy;

  beforeEach(() => {
    todayTasks$ = new BehaviorSubject<TaskDetailResponse[]>([]);
    loadTodayTasks = jasmine.createSpy().and.resolveTo();
    TestBed.configureTestingModule({ providers: [provideRouter([]), {
      provide: TaskService, useValue: { todayTasks$, loading$: new BehaviorSubject(false), loadTodayTasks },
    }] });
    fixture = TestBed.createComponent(TodayPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('never shows yesterday, future or undated tasks, and refreshes after local midnight', () => {
    jasmine.clock().install();
    try {
      jasmine.clock().mockDate(new Date(2026, 11, 9, 23, 59));
      component.ionViewWillEnter();
      const task = (title: string, due_date?: string): TaskDetailResponse => ({
        title, due_date, priority: 1, completed: false, is_important: false, is_frog: false,
      });
      todayTasks$.next([task('Ayer', '2026-12-08'), task('Hoy', '2026-12-09'),
        task('Futura', '2026-12-10'), task('Sin fecha')]);
      expect(component.todayTasks.map(t => t.title)).toEqual(['Hoy']);
      expect(loadTodayTasks).toHaveBeenCalledWith('2026-12-09');
      jasmine.clock().mockDate(new Date(2026, 11, 10, 0, 0));
      component.refreshAfterDayChange();
      expect(component.todayTasks).toEqual([]);
      expect(loadTodayTasks).toHaveBeenCalledWith('2026-12-10');
      todayTasks$.next([task('Nuevo día', '2026-12-10')]);
      expect(component.todayTasks.map(t => t.title)).toEqual(['Nuevo día']);
    } finally {
      component.ionViewDidLeave();
      jasmine.clock().uninstall();
    }
  });

  it('shows a persistent retry if loading fails', async () => {
    loadTodayTasks.and.rejectWith(new Error('Disconnected'));
    await component.loadTodayTasks();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role=alert]').textContent).toContain('No se pudieron cargar');
  });
});
