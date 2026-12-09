import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AlertController, IonButton } from '@ionic/angular/standalone';
import { TaskService } from '../services/task.service';

@Component({
  selector: 'app-task-actions',
  standalone: true,
  imports: [RouterLink, IonButton],
  template: `
    <ion-button fill="clear" size="small" [routerLink]="['/tabs/tasks', taskId, 'edit']"
      [queryParams]="returnToTasks ? { from: 'tasks' } : {}">
      Editar
    </ion-button>
    <ion-button fill="clear" size="small" color="danger" [disabled]="busy" (click)="confirmDelete()">
      Borrar
    </ion-button>
  `,
})
export class TaskActionsComponent {
  @Input({ required: true }) taskId!: number;
  @Input() returnToTasks = false;
  @Output() deleted = new EventEmitter<void>();
  busy = false;

  constructor(private alerts: AlertController, private tasks: TaskService) {}

  async confirmDelete(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    const id = this.taskId;
    try {
      const alert = await this.alerts.create({
        header: '¿Borrar esta tarea?',
        message: 'No se puede deshacer.',
        buttons: [
          { text: 'Cancelar', role: 'cancel' },
          { text: 'Borrar tarea', role: 'confirm' },
        ],
      });
      await alert.present();
      const { role } = await alert.onDidDismiss();
      if (role !== 'confirm') return;
      await this.tasks.deleteTask(id);
      this.deleted.emit();
    } catch {
      // TaskService muestra los errores de borrado y conserva la tarea en pantalla.
    } finally {
      this.busy = false;
    }
  }
}
