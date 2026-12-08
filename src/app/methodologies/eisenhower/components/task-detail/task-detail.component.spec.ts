import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular/standalone';
import { TaskDetailComponent } from './task-detail.component';

describe('TaskDetailComponent', () => {
  const task = { id: 1, title: 'Review task' };
  let fixture: ComponentFixture<TaskDetailComponent>;
  let dismiss: jasmine.Spy;

  beforeEach(async () => {
    dismiss = jasmine.createSpy('dismiss').and.resolveTo(true);
    await TestBed.configureTestingModule({
      imports: [TaskDetailComponent],
      providers: [{ provide: ModalController, useValue: { dismiss } }],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskDetailComponent);
    fixture.componentRef.setInput('task', task);
    fixture.detectChanges();
  });

  it('returns the completed task when closing the modal', () => {
    fixture.componentInstance.completeTask();

    expect(dismiss).toHaveBeenCalledOnceWith({ completed: true, task });
  });
});
