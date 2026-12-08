import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TaskDetailResponse, TaskPriority } from '../../../models/task.model';
import { TaskService } from '../../../services/task.service';
import { TaskGroupPage } from './task-group.page';

describe('TaskGroupPage', () => {
  const task: TaskDetailResponse = {
    id: 1,
    title: 'Review task',
    completed: false,
    priority: TaskPriority.Low,
    is_important: false,
    is_frog: false,
  };
  let getTasksByCategoryGrouped: jasmine.Spy;

  beforeEach(async () => {
    getTasksByCategoryGrouped = jasmine.createSpy('getTasksByCategoryGrouped').and.resolveTo({
      overdue: [],
      pending: [task],
      completed: [],
    });

    await TestBed.configureTestingModule({
      imports: [TaskGroupPage],
      providers: [
        provideRouter([{ path: 'tasks/group/:type/:value', component: TaskGroupPage }]),
        { provide: TaskService, useValue: { getTasksByCategoryGrouped } },
      ],
    }).compileComponents();
  });

  it('loads the group identified by the route parameters', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/tasks/group/category/42', TaskGroupPage);
    await harness.fixture.whenStable();

    expect(getTasksByCategoryGrouped).toHaveBeenCalledOnceWith(42);
    expect(page.pending).toEqual([task]);
    expect(page.totalTasks).toBe(1);
  });
});
