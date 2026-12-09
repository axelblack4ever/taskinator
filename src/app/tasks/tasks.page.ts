import { Component } from '@angular/core';
import { AsyncPipe, DatePipe, NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IonButton, IonContent, IonHeader, IonItem, IonLabel, IonList, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { TaskService } from '../services/task.service';
import { TaskActionsComponent } from './task-actions.component';

@Component({
  selector: 'app-tasks',
  templateUrl: './tasks.page.html',
  styleUrls: ['./tasks.page.scss'],
  standalone: true,
  imports: [AsyncPipe, DatePipe, NgFor, NgIf, RouterLink, IonButton, IonContent, IonHeader, IonItem,
    IonLabel, IonList, IonTitle, IonToolbar, TaskActionsComponent],
})
export class TasksPage {
  loading = false;
  loadError = false;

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
