import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonGrid,
  IonRow,
  IonCol,
  IonButton,
  IonIcon,
  IonAlert,
  IonPopover,
  IonRefresher,
  IonRefresherContent
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { informationCircle, refreshOutline, checkmark } from 'ionicons/icons';
import { TaskService } from '../../services/task.service';
import { TaskDetailResponse } from '../../models/task.model';

@Component({
  selector: 'app-eat-the-frog',
  templateUrl: './frog.page.html',
  styleUrls: ['./frog.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonGrid,
    IonRow,
    IonCol,
    IonButton,
    IonIcon,
    IonAlert,
    IonPopover,
    IonRefresher,
    IonRefresherContent
  ]
})
export class EatTheFrogPage implements OnInit {
  frogTasks: TaskDetailResponse[] = [];
  currentFrog: TaskDetailResponse | null = null;
  rotationsLeft = 3;
  completing = false;
  loadingFrogs = false;
  completedForNow = false;
  nextFrogPromptOpen = false;
  readonly nextFrogButtons = [
    { text: 'No', role: 'cancel' },
    { text: 'Sí', role: 'confirm' }
  ];

  constructor(
    private taskService: TaskService
  ) {
    addIcons({ informationCircle, refreshOutline, checkmark });
  }

  ngOnInit() {
    this.loadFrogTasks();
  }

  async loadFrogTasks() {
    if (this.loadingFrogs || this.completing) { return; }
    this.loadingFrogs = true;
    try {
      const currentId = this.currentFrog?.id;
      const pending = await this.taskService.getFrogTasks();
      const currentIndex = currentId == null ? -1 : pending.findIndex(task => task.id === currentId);
      this.frogTasks = currentIndex > 0
        ? [...pending.slice(currentIndex), ...pending.slice(0, currentIndex)]
        : pending;
      this.currentFrog = this.frogTasks[0] ?? null;
      if (!this.currentFrog) { this.completedForNow = false; }
    } catch (error) {
      console.error('Error loading frog tasks', error);
    } finally {
      this.loadingFrogs = false;
    }
  }

  async refreshFrogs(refresher: Pick<IonRefresher, 'complete'>) {
    try {
      await this.loadFrogTasks();
    } finally {
      await refresher.complete();
    }
  }

  async completeCurrentFrog() {
    const id = this.currentFrog?.id;
    if (id == null || this.loadingFrogs || this.completing || this.completedForNow) { return; }
    this.completing = true;
    try {
      await this.taskService.toggleTaskCompletion(id, true);
      this.frogTasks = this.frogTasks.filter(task => task.id !== id);
      this.currentFrog = this.frogTasks[0] ?? null;
      this.rotationsLeft = 3;
      this.completedForNow = this.currentFrog !== null;
      this.nextFrogPromptOpen = this.completedForNow;
    } catch (error) {
      console.error('Error completing frog task', error);
    } finally {
      this.completing = false;
    }
  }

  onNextFrogDismiss(role?: string) {
    this.nextFrogPromptOpen = false;
    if (role === 'confirm') {
      this.resumeFrog();
    }
  }

  resumeFrog() {
    this.completedForNow = false;
  }

  async rotateFrog() {
    if (this.loadingFrogs || this.completing || this.completedForNow || this.rotationsLeft <= 0 || this.frogTasks.length <= 1) { return; }
    this.rotationsLeft--;
    this.frogTasks.push(this.frogTasks.shift()!);
    this.currentFrog = this.frogTasks[0] || null;
  }
}
