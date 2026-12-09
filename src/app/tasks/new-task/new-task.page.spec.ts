import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { TaskService } from '../../services/task.service';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NewTaskPage } from './new-task.page';

describe('NewTaskPage', () => {
  let component: NewTaskPage;
  let fixture: ComponentFixture<NewTaskPage>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(NewTaskPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('NewTaskPage edit mode', () => {
  let updateTask: jasmine.Spy;
  let createTask: jasmine.Spy;
  let getTaskDetails: jasmine.Spy;
  let navigateByUrl: jasmine.Spy;
  let page: NewTaskPage;

  beforeEach(() => {
    const route = { snapshot: { paramMap: convertToParamMap({ taskId: '42' }), queryParamMap: convertToParamMap({ from: 'tasks' }) } };
    navigateByUrl = jasmine.createSpy().and.resolveTo(true);
    updateTask = jasmine.createSpy().and.resolveTo({});
    createTask = jasmine.createSpy().and.resolveTo({});
    getTaskDetails = jasmine.createSpy().and.resolveTo({
      title: 'Original', description: 'Old description', tags: ['salud'],
      category_id: 1, due_date: '2026-12-09', priority: 1, is_important: true,
      completed: true, is_frog: false, task_type: 'maintenance',
    });
    page = new NewTaskPage({ navigateByUrl } as unknown as Router,
      route as ActivatedRoute, { getTaskDetails, updateTask, createTask } as unknown as TaskService);
  });

  it('loads the existing fields and saves without creating a duplicate or resetting completion', async () => {
    await page.ngOnInit();
    expect(getTaskDetails).toHaveBeenCalledOnceWith(42);
    expect(page.newTask.title).toBe('Original');
    page.newTask.title = '  Cambiada  ';
    page.newTask.description = '';
    page.newTask.tags = [];
    await page.saveTask();
    expect(updateTask).toHaveBeenCalledOnceWith(42, jasmine.objectContaining({
      title: 'Cambiada', description: null, tags: [], category_id: 1, priority: 1,
    }));
    expect(updateTask.calls.mostRecent().args[1].completed).toBeUndefined();
    expect(createTask).not.toHaveBeenCalled();
    expect(navigateByUrl).toHaveBeenCalledOnceWith('/tabs/tasks', { replaceUrl: true });
  });

  it('preserves the form and does not navigate when saving fails, then allows a retry', async () => {
    await page.ngOnInit();
    page.newTask.title = 'Mi borrador';
    page.newTask.description = 'No se debe perder';
    page.newTask.category_id = 2;
    page.hasDueDate = false;
    updateTask.and.rejectWith(new Error('Network failed'));
    await page.saveTask();
    expect(page.saveError).toContain('No se pudo guardar');
    expect(page.newTask.title).toBe('Mi borrador');
    expect(page.newTask.description).toBe('No se debe perder');
    expect(page.newTask.category_id).toBe(2);
    expect(page.isLoading).toBeFalse();
    expect(navigateByUrl).not.toHaveBeenCalled();
    updateTask.and.resolveTo({});
    await page.saveTask();
    expect(updateTask.calls.mostRecent().args[1].due_date).toBeNull();
    expect(navigateByUrl).toHaveBeenCalledTimes(1);
    expect(page.saveError).toBe('');
  });

  it('does not save if the task could not be loaded', async () => {
    getTaskDetails.and.rejectWith(new Error('No matching row'));
    await page.ngOnInit();
    expect(page.loadError).toBeTrue();
    await page.saveTask();
    expect(updateTask).not.toHaveBeenCalled();
    expect(createTask).not.toHaveBeenCalled();
  });
});

describe('NewTaskPage create mode', () => {
  for (const [from, withDate] of [['tasks', false], ['today', true]] as const) {
    it(`only proposes a date automatically when opened from Hoy (from=${from})`, async () => {
      const route = { snapshot: { paramMap: convertToParamMap({}), queryParamMap: convertToParamMap({ from }) } };
      const navigateByUrl = jasmine.createSpy().and.resolveTo(true);
      const createTask = jasmine.createSpy().and.resolveTo({});
      const page = new NewTaskPage({ navigateByUrl } as unknown as Router,
        route as ActivatedRoute, { createTask } as unknown as TaskService);
      page.newTask.title = 'Solo título';
      expect(page.hasDueDate).toBe(withDate);
      await page.saveTask();
      expect(createTask.calls.mostRecent().args[0].due_date)
        .toBe(withDate ? page.newTask.due_date : undefined);
      expect(createTask.calls.mostRecent().args[0].category_id).toBeUndefined();
      expect(createTask.calls.mostRecent().args[0].task_type).toBeUndefined();
    });
  }
});
