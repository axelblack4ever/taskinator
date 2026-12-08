import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { TaskPriority } from '../../../models/task.model';

import { TaskSwapModalComponent } from './task-swap-modal.component';

describe('TaskSwapModalComponent', () => {
  let component: TaskSwapModalComponent;
  let fixture: ComponentFixture<TaskSwapModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskSwapModalComponent, IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskSwapModalComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('currentTask', {
      id: 1,
      title: 'Tarea de prueba',
      completed: false,
      priority: TaskPriority.Low,
      is_important: false,
      is_frog: false,
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
