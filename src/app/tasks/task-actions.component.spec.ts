import { AlertController } from '@ionic/angular/standalone';
import { TaskService } from '../services/task.service';
import { TaskActionsComponent } from './task-actions.component';

describe('TaskActionsComponent', () => {
  let component: TaskActionsComponent;
  let deleteTask: jasmine.Spy;
  let dismiss: jasmine.Spy;
  let deleted: jasmine.Spy;

  beforeEach(() => {
    dismiss = jasmine.createSpy().and.resolveTo({ role: 'cancel' });
    deleteTask = jasmine.createSpy().and.resolveTo(undefined);
    const alerts = { create: async () => ({ present: async () => {}, onDidDismiss: dismiss }) };
    component = new TaskActionsComponent(alerts as unknown as AlertController, { deleteTask } as unknown as TaskService);
    component.taskId = 42;
    deleted = jasmine.createSpy();
    component.deleted.subscribe(deleted);
  });

  it('does not delete a task when confirmation is cancelled', async () => {
    await component.confirmDelete();
    expect(deleteTask).not.toHaveBeenCalled();
    expect(deleted).not.toHaveBeenCalled();
  });

  it('deletes only the confirmed task and notifies the list', async () => {
    dismiss.and.resolveTo({ role: 'confirm' });
    await component.confirmDelete();
    expect(deleteTask).toHaveBeenCalledOnceWith(42);
    expect(deleted).toHaveBeenCalledTimes(1);
  });

  it('does not remove the task from the list when Supabase rejects the deletion', async () => {
    dismiss.and.resolveTo({ role: 'confirm' });
    deleteTask.and.rejectWith(new Error('No matching row'));
    await component.confirmDelete();
    expect(deleted).not.toHaveBeenCalled();
    expect(component.busy).toBeFalse();
  });
});
