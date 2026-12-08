import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular/standalone';
import { TaskPriority } from '../../../../models/task.model';
import { TaskDetailComponent } from './task-details.component';

describe('TaskDetailComponent', () => {
  let fixture: ComponentFixture<TaskDetailComponent>;
  let modalController: jasmine.SpyObj<ModalController>;

  beforeEach(async () => {
    modalController = jasmine.createSpyObj<ModalController>('ModalController', ['dismiss']);
    await TestBed.configureTestingModule({
      imports: [TaskDetailComponent],
      providers: [{ provide: ModalController, useValue: modalController }],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskDetailComponent);
  });

  it('should render the selected task', () => {
    fixture.componentRef.setInput('task', {
      title: 'Revisar el plan',
      completed: false,
      priority: TaskPriority.Low,
      is_important: false,
      is_frog: false,
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h1')?.textContent?.trim()).toBe('Revisar el plan');
  });

  it('should return the selected task when marked complete', () => {
    const task = {
      title: 'Revisar el plan',
      completed: false,
      priority: TaskPriority.Low,
      is_important: false,
      is_frog: false,
    };
    fixture.componentRef.setInput('task', task);
    fixture.componentInstance.completeTask();

    expect(modalController.dismiss).toHaveBeenCalledOnceWith({ completed: true, task });
  });
});
