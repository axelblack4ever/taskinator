import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { Task, TaskPriority } from '../models/task.model';
import { TaskService } from '../services/task.service';
import { TasksPage } from './tasks.page';

describe('TasksPage', () => {
  let component: TasksPage;
  let fixture: ComponentFixture<TasksPage>;
  let tasks$: BehaviorSubject<Task[]>;

  const task = (title: string, due_date?: string, completed = false): Task => ({
    title, due_date, completed, priority: TaskPriority.Low, is_important: false, is_frog: false,
  });

  beforeEach(() => {
    tasks$ = new BehaviorSubject<Task[]>([]);
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: TaskService, useValue: { tasks$ } }],
    });
    fixture = TestBed.createComponent(TasksPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('only treats incomplete tasks before the local calendar day as overdue', () => {
    const yesterday = task('Ayer', '2026-12-08');
    const others = [
      task('Hoy', '2026-12-09'), task('Mañana', '2026-12-10'),
      task('Sin fecha'), task('Completada ayer', '2026-12-08', true),
    ];
    const now = new Date(2026, 11, 9, 0, 5);
    expect(component.visibleTasks([yesterday, ...others], now)).toEqual(others);
    component.showOverdue = true;
    expect(component.visibleTasks([yesterday, ...others], now)).toEqual([yesterday]);
  });

  it('displays the stored calendar date without shifting it to the previous day', () => {
    tasks$.next([task('Con fecha', '2026-12-09', true), task('Cambio de año', '2027-01-01'), task('Sin fecha')]);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const rows = Array.from(host.querySelectorAll('ion-item'), row => row.textContent);
    expect(rows[0]).toContain('09/12/2026');
    expect(rows[0]).not.toContain('08/12/2026');
    expect(rows[1]).toContain('01/01/2027');
    expect(rows[2]).not.toMatch(/[0-9]{2}[/][0-9]{2}[/][0-9]{4}/);
  });

  it('moves pending tasks at local midnight without adding undated or completed ones to overdue', () => {
    const taskForToday = task('Hoy anterior', '2026-12-09');
    const without = task('Sin fecha');
    const done = task('Terminada', '2026-12-09', true);
    component.refreshCalendar(new Date(2026, 11, 9, 23, 59));
    expect(component.visibleTasks([taskForToday, without, done])).toEqual([taskForToday, without, done]);
    component.refreshCalendar(new Date(2026, 11, 10, 0, 0));
    expect(component.visibleTasks([taskForToday, without, done])).toEqual([without, done]);
    component.showOverdue = true;
    expect(component.visibleTasks([taskForToday, without, done])).toEqual([taskForToday]);
    component.search = 'NO COINCIDE';
    expect(component.visibleTasks([taskForToday, without, done])).toEqual([]);
    component.search = 'HOY';
    expect(component.visibleTasks([taskForToday, without, done])).toEqual([taskForToday]);
  });

  it('switches between non-overdue and overdue lists, without mixing them', () => {
    tasks$.next([task('Pendiente antigua', '2000-01-01'), task('Sin programar')]);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const toggle = () => {
      const button = host.querySelector<HTMLElement>('ion-button[fill="outline"]')!;
      button.click();
      fixture.detectChanges();
    };
    const titles = () => Array.from(host.querySelectorAll('ion-item h2'), node => node.textContent);
    expect(titles()).toEqual(['Sin programar']);
    expect(host.textContent).toContain('Mostrar vencidas');
    toggle();
    expect(titles()).toEqual(['Pendiente antigua']);
    expect(host.textContent).toContain('Volver a tareas');

    tasks$.next([task('Pendiente antigua', '2000-01-01', true), task('Sin programar')]);
    fixture.detectChanges();
    expect(titles()).toEqual([]);
    expect(host.textContent).toContain('No tienes tareas vencidas.');

    toggle();
    expect(titles()).toEqual(['Pendiente antigua', 'Sin programar']);
  });
});
