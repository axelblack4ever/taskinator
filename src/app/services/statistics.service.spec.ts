import { TestBed } from '@angular/core/testing';
import { TaskDetailResponse, TaskPriority } from '../models/task.model';
import { StatisticsService } from './statistics.service';
import { SupabaseService } from './supabase.service';

describe('StatisticsService', () => {
  let service: StatisticsService;
  let supabase: jasmine.SpyObj<SupabaseService>;

  function makeTask(title: string, attributes: Partial<TaskDetailResponse> = {}): TaskDetailResponse {
    return {
      title,
      completed: false,
      priority: TaskPriority.Low,
      is_important: false,
      is_frog: false,
      ...attributes,
    };
  }

  beforeEach(() => {
    supabase = jasmine.createSpyObj<SupabaseService>('SupabaseService', ['getAll']);
    TestBed.configureTestingModule({
      providers: [
        StatisticsService,
        { provide: SupabaseService, useValue: supabase },
      ],
    });
    service = TestBed.inject(StatisticsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load tasks and compute total, pending and completed counts', async () => {
    supabase.getAll.and.resolveTo([makeTask('a'), makeTask('b', { completed: true })]);
    await service.loadData();

    expect(supabase.getAll).toHaveBeenCalledOnceWith('tasks');
    expect(service.getTotalTasks()).toBe(2);
    expect(service.getPendingTotal()).toBe(1);
    expect(service.getCompletedTotal()).toBe(1);
  });

  it('should compute pending and historical counts per category', async () => {
    supabase.getAll.and.resolveTo([
      makeTask('a', { category_name: 'Trabajo' }),
      makeTask('b', { category_name: 'Trabajo', completed: true }),
      makeTask('c'),
    ]);
    await service.loadData();

    expect(service.getCountsPerCategory()).toEqual([
      { name: 'Trabajo', pending: 1, historical: 2 },
      { name: null, pending: 1, historical: 1 },
    ]);
  });

  it('should compute completed tasks per week', async () => {
    supabase.getAll.and.resolveTo([
      makeTask('a', { completed: true, completed_at: '2024-05-07T12:00:00' }),
      makeTask('b', { completed: true, completed_at: '2024-05-08T12:00:00' }),
      makeTask('c'),
    ]);
    await service.loadData();

    expect(service.getCompletedTasksPerWeek()).toEqual([{ week: '2024-W19', count: 2 }]);
  });
});
