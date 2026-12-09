import { Component, OnDestroy } from '@angular/core';
import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonButton, IonContent, IonHeader, IonItem, IonLabel, IonList, IonSearchbar, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { isOverdue, localCalendarDay } from '../models/task-calendar';
import { Task } from '../models/task.model';
import { TaskService } from '../services/task.service';
import { TaskActionsComponent } from './task-actions.component';

@Component({
  selector: 'app-tasks',
  templateUrl: './tasks.page.html',
  styleUrls: ['./tasks.page.scss'],
  standalone: true,
  imports: [AsyncPipe, FormsModule, NgFor, NgIf, RouterLink, IonButton, IonContent, IonHeader, IonItem,
    IonLabel, IonList, IonSearchbar, IonTitle, IonToolbar, TaskActionsComponent],
})
export class TasksPage implements OnDestroy {
  loading = false;
  loadError = false;
  showOverdue = false;
  search = '';
  stateError = '';
  changing = new Set<number>();
  private calendarTimer?: ReturnType<typeof setInterval>;
  private day = localCalendarDay();

  refreshCalendar(now = new Date()) {
    this.day = localCalendarDay(now);
  }

  ionViewDidLeave() {
    clearInterval(this.calendarTimer);
  }

  ngOnDestroy() {
    this.ionViewDidLeave();
  }

  async changeCompletion(task: Task) {
    if (task.id == null || this.changing.has(task.id)) return;
    this.changing.add(task.id);
    this.stateError = '';
    try {
      await this.taskService.toggleTaskCompletion(task.id, !task.completed);
    } catch {
      this.stateError = 'No se pudo cambiar el estado. Comprueba la conexión e inténtalo de nuevo.';
    } finally {
      this.changing.delete(task.id);
    }
  }

  formatDueDate(dueDate: string): string {
    // Supabase returns a calendar date (YYYY-MM-DD), not a moment in time.
    const [year, month, day] = dueDate.split('-');
    return `${day}/${month}/${year}`;
  }

  visibleTasks(tasks: readonly Task[], now?: Date): Task[] {
    const today = now ? localCalendarDay(now) : this.day;
    const search = this.search.trim().toLocaleLowerCase();
    return tasks.filter(task => isOverdue(task, today) === this.showOverdue &&
      (!search || task.title.toLocaleLowerCase().includes(search)));
  }

  constructor(readonly taskService: TaskService) {}

  async ionViewWillEnter() {
    this.ionViewDidLeave();
    this.refreshCalendar();
    this.calendarTimer = setInterval(() => this.refreshCalendar(), 15_000);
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
