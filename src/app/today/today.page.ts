// src/app/today/today.page.ts
import { Component, HostListener, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonButtons,
  IonMenuButton,
  IonList,
  IonItem,
  IonLabel,
  IonBadge,
  IonSpinner,
  IonButton,
  IonCheckbox,
  IonRefresher,
  IonRefresherContent,
  IonIcon,
  ToastController
} from '@ionic/angular/standalone';
import { TaskActionsComponent } from '../tasks/task-actions.component';
import { localCalendarDay } from '../models/task-calendar';
import { TaskService } from '../services/task.service';
import { TaskDetailResponse } from '../models/task.model';
import { Subscription } from 'rxjs';
import { addIcons } from 'ionicons';
import { add } from 'ionicons/icons';

@Component({
  selector: 'app-today',
  templateUrl: './today.page.html',
  styleUrls: ['./today.page.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    RouterLink,
    TaskActionsComponent,
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    IonButtons,
    IonMenuButton,
    IonList,
    IonItem,
    IonLabel,
    IonBadge,
    IonSpinner,
    IonButton,
    IonCheckbox,
    IonRefresher,
    IonRefresherContent,
    IonIcon
  ]
})
export class TodayPage implements OnInit, OnDestroy {
  private loadedTasks: TaskDetailResponse[] = [];
  private activeDay = localCalendarDay();
  private calendarTimer?: ReturnType<typeof setInterval>;
  private viewActive = false;
  private refreshRequest = 0;
  loadError = false;

  get todayTasks(): TaskDetailResponse[] {
    const today = localCalendarDay();
    return this.loadedTasks.filter(task => task.due_date === today);
  }
  isLoading = false;
  private subscriptions: Subscription[] = [];
  
  constructor(
    private taskService: TaskService,
    private toastController: ToastController
  ) {
    // Registrar los iconos necesarios
    addIcons({
      add
    });
  }

  ngOnInit() {
    // Suscribirse a los cambios en las tareas de hoy
    this.subscriptions.push(
      this.taskService.todayTasks$.subscribe(tasks => {
        this.loadedTasks = tasks;
      })
    );
    
    // Suscribirse al estado de carga
    this.subscriptions.push(
      this.taskService.loading$.subscribe(loading => {
        this.isLoading = loading;
      })
    );
    
  }

  ionViewWillEnter() {
    this.ionViewDidLeave();
    this.viewActive = true;
    void this.loadTodayTasks();
    this.calendarTimer = setInterval(() => this.refreshAfterDayChange(), 15_000);
  }

  ionViewDidLeave() {
    this.viewActive = false;
    clearInterval(this.calendarTimer);
  }

  @HostListener('document:visibilitychange')
  refreshAfterDayChange() {
    if (this.viewActive && localCalendarDay() !== this.activeDay) {
      this.loadedTasks = [];
      void this.loadTodayTasks();
    }
  }
  
  ngOnDestroy() {
    this.ionViewDidLeave();
    // Limpiar suscripciones al destruir el componente
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }
  
  async loadTodayTasks() {
    const request = ++this.refreshRequest;
    this.activeDay = localCalendarDay();
    this.loadError = false;
    try {
      await this.taskService.loadTodayTasks(this.activeDay);
    } catch {
      if (request === this.refreshRequest) this.loadError = true;
    }
  }
  
  async doRefresh(event: any) {
    try {
      await this.loadTodayTasks();
    } finally {
      event.target.complete();
    }
  }
  
  async markAsComplete(taskId: number) {
    if (taskId === undefined) return;
    
    const task = this.todayTasks.find(t => t.id === taskId);
    if (task) {
      try {
        // Determinar el nuevo estado - la negación del estado actual
        const newCompletedState = !task.completed;
        
        await this.taskService.toggleTaskCompletion(taskId, newCompletedState);
      } catch (error) {
        console.error('Error actualizando tarea:', error);
        this.showToast('Error al actualizar la tarea');
      }
    }
  }
  
  async showToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color: 'danger'
    });
    toast.present();
  }
}