import { Component } from '@angular/core';
import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IonButton, IonContent, IonHeader, IonItem, IonLabel, IonList, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { Task } from '../models/task.model';
import { TaskService } from '../services/task.service';
import { TaskActionsComponent } from './task-actions.component';

@Component({
  selector: 'app-tasks',
  templateUrl: './tasks.page.html',
  styleUrls: ['./tasks.page.scss'],
  standalone: true,
  imports: [AsyncPipe, NgFor, NgIf, RouterLink, IonButton, IonContent, IonHeader, IonItem,
    IonLabel, IonList, IonTitle, IonToolbar, TaskActionsComponent],
})
export class TasksPage {
  loading = false;
  loadError = false;
  showOverdue = false;

  formatDueDate(dueDate: string): string {
    // Supabase returns a calendar date (YYYY-MM-DD), not a moment in time.
    const [year, month, day] = dueDate.split('-');
    return `${day}/${month}/${year}`;
  }

  visibleTasks(tasks: readonly Task[], now = new Date()): Task[] {
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    return tasks.filter(task => {
      const overdue = !task.completed && !!task.due_date && task.due_date < today;
      return overdue === this.showOverdue;
    });
  }

  constructor(readonly taskService: TaskService) {}

  async ionViewWillEnter() {
    this.loading = true;
    this.loadError = false;
    try {
      await this.taskService.loadTasks();
    } catch {
      this.loadError = true;
    } finally {
      this.loading = false;
    }
  }
}
