import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular/standalone';
import { TaskDetailResponse, TaskPriority } from '../../models/task.model';
import { SupabaseService } from '../../services/supabase.service';
import { TaskService } from '../../services/task.service';
import { ThreeThreeThreePage } from './three-three-three.page';

describe('ThreeThreeThreePage', () => {
  let fixture: ComponentFixture<ThreeThreeThreePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ThreeThreeThreePage],
      providers: [
        { provide: ModalController, useValue: {} },
        { provide: TaskService, useValue: {} },
        {
          provide: SupabaseService,
          useValue: {
            client: {
              from: () => ({
                select: () => ({
                  order: async () => ({ data: [], error: null }),
                }),
              }),
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ThreeThreeThreePage);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('opens and closes the inline task details modal', async () => {
    const component = fixture.componentInstance;
    const task: TaskDetailResponse = {
      id: 1,
      title: 'Review task',
      completed: false,
      priority: TaskPriority.Low,
      is_important: false,
      is_frog: false,
    };

    await component.openTaskDetails(task);

    expect(component.selectedTask).toBe(task);
    expect(component.isModalOpen).toBeTrue();

    component.closeTaskDetails();

    expect(component.selectedTask).toBeNull();
    expect(component.isModalOpen).toBeFalse();
  });
});
