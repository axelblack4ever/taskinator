// src/app/services/task.service.spec.ts
import { TestBed } from '@angular/core/testing';
import { TaskService } from './task.service';
import { SupabaseService } from './supabase.service';

describe('TaskService', () => {
  let service: TaskService;
  let supabaseSpy: jasmine.SpyObj<SupabaseService>;

  beforeEach(() => {
    const spy = jasmine.createSpyObj('SupabaseService', [
      'query', 'insert', 'update', 'delete', 'getById', 'getAll'
    ]);
    
    TestBed.configureTestingModule({
      providers: [
        TaskService,
        { provide: SupabaseService, useValue: spy }
      ]
    });
    
    service = TestBed.inject(TaskService);
    supabaseSpy = TestBed.inject(SupabaseService) as jasmine.SpyObj<SupabaseService>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('queries the authenticated detail view for exactly the requested local day', async () => {
    const builder = jasmine.createSpyObj('builder', ['select', 'eq', 'order']);
    builder.select.and.returnValue(builder);
    builder.eq.and.returnValue(builder);
    builder.order.and.returnValue(builder);
    supabaseSpy.query.and.callFake(async (_table, build) => {
      build(builder);
      return [];
    });
    await service.loadTodayTasks('2026-12-10');
    expect(supabaseSpy.query.calls.mostRecent().args[0]).toBe('task_details');
    expect(builder.eq).toHaveBeenCalledOnceWith('due_date', '2026-12-10');
  });

  it('writes and clears the completion timestamp as a task is completed and reopened', async () => {
    supabaseSpy.update.and.resolveTo({ id: 2 });
    await service.toggleTaskCompletion(2, true);
    expect(supabaseSpy.update).toHaveBeenCalledWith('tasks', 2, {
      completed: true, completed_at: jasmine.any(String),
    });
    await service.toggleTaskCompletion(2, false);
    expect(supabaseSpy.update).toHaveBeenCalledWith('tasks', 2, {
      completed: false, completed_at: null,
    });
  });
});