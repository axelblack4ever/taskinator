// src/app/tasks/new-task/new-task.page.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonButtons, 
  IonBackButton,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea,
  IonSelect,
  IonSelectOption,
  IonDatetime,
  IonDatetimeButton,
  IonModal,
  IonButton,
  IonIcon,
  IonCheckbox,
  IonChip,
  IonPopover,
  IonSpinner
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  calendar, 
  flag, 
  save, 
  informationCircle, 
  checkmark,
  business,
  rocket,
  construct
} from 'ionicons/icons';
import { localCalendarDay } from '../../models/task-calendar';
import { TASK_CATEGORIES } from '../../models/task-catalog';
import { TaskService } from '../../services/task.service';
import { CreateTaskRequest, TaskPriority, TaskType } from '../../models/task.model';

@Component({
  selector: 'app-new-task',
  templateUrl: './new-task.page.html',
  styleUrls: ['./new-task.page.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    IonButtons, 
    IonBackButton,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonDatetime,
    IonDatetimeButton,
    IonModal,
    IonButton,
    IonIcon,
    IonCheckbox,
    IonChip,
    IonPopover,
    IonSpinner
  ]
})
export class NewTaskPage implements OnInit {
  
  newTask = {
    title: '',
    description: '',
    category_id: null as number | null,
    due_date: localCalendarDay(),
    priority: 0,
    task_type: null as string | null,
    isImportant: false,
    isFrog: false,
    tags: [] as string[]
  };
  
  readonly categories = TASK_CATEGORIES;

  // Tipos de tarea con descripciones
  taskTypes = [
    { 
      value: 'deep_work', 
      label: 'Trabajo Profundo',
      icon: 'business',
      description: 'Tareas que requieren alta concentración, creatividad y esfuerzo mental sostenido. Enfocado en proyectos de largo plazo y resultados significativos.'
    },
    { 
      value: 'impulse', 
      label: 'Tareas de Impulso',
      icon: 'rocket',
      description: 'Acciones que generan avances tangibles y respuestas inmediatas. Enfocado en el progreso diario y la resolución de problemas puntuales.'
    },
    { 
      value: 'maintenance', 
      label: 'Mantenimiento',
      icon: 'construct',
      description: 'Tareas rutinarias y administrativas que mantienen el flujo de trabajo. Enfocado en la organización, la comunicación y la gestión de tareas menores.'
    }
  ];

  // Etiquetas disponibles
  availableTags = [
    { value: 'salud', label: 'Salud' },
    { value: 'finanzas', label: 'Finanzas' },
    { value: 'relaciones', label: 'Relaciones personales' },
    { value: 'desarrollo_personal', label: 'Desarrollo personal' },
    { value: 'trabajo', label: 'Trabajo' }
  ];
  
  isLoading = false;
  readonly returnUrl: string;
  readonly editId: string | null;
  editReady = false;
  loadError = false;
  hasDueDate = false;
  saveError = '';
  
  constructor(
    private router: Router,
    route: ActivatedRoute,
    private taskService: TaskService
  ) {
    this.editId = route.snapshot.paramMap.get('taskId');
    this.returnUrl = route.snapshot.queryParamMap.get('from') === 'tasks' ? '/tabs/tasks' : '/tabs/today';
    this.hasDueDate = this.editId === null && this.returnUrl === '/tabs/today';
    addIcons({
      calendar,
      flag,
      save,
      informationCircle,
      checkmark,
      business,
      rocket,
      construct
    });
  }

  async ngOnInit() {
    if (this.editId === null) return;

    this.isLoading = true;
    try {
      const id = Number(this.editId);
      if (!/^[1-9]\d*$/.test(this.editId) || !Number.isSafeInteger(id)) throw new Error('ID inválido');
      const task = await this.taskService.getTaskDetails(id);
      if (!task) throw new Error('Tarea no disponible');
      this.newTask = {
        title: task.title,
        description: task.description ?? '',
        category_id: task.category_id ?? null,
        due_date: task.due_date ?? localCalendarDay(),
        priority: task.priority,
        task_type: task.task_type ?? null,
        isImportant: task.is_important,
        isFrog: task.is_frog,
        tags: Array.isArray(task.tags) ? [...task.tags] : [],
      };
      this.hasDueDate = !!task.due_date;
      this.editReady = true;
    } catch {
      this.loadError = true;
    } finally {
      this.isLoading = false;
    }
  }
  
  async saveTask() {
    if (this.isLoading || (this.editId !== null && !this.editReady)) return;
    this.saveError = '';
    if (!this.newTask.title.trim()) {
      this.saveError = 'Escribe un título para guardar la tarea.';
      return;
    }
    
    this.isLoading = true;
    
    try {
      // Convertir los datos del formulario al formato requerido por el servicio
      const taskRequest: CreateTaskRequest = {
        title: this.newTask.title.trim(),
        description: this.newTask.description || undefined,
        due_date: this.hasDueDate ? this.newTask.due_date.slice(0, 10) : undefined,
        priority: this.newTask.priority as TaskPriority,
        category_id: this.newTask.category_id || undefined,
        task_type: this.newTask.task_type as TaskType || undefined,
        is_important: this.newTask.isImportant,
        is_frog: this.newTask.isFrog,
        tags: this.newTask.tags.length > 0 ? this.newTask.tags : undefined
      };
      
      // Guardar la tarea utilizando el servicio
      if (this.editId !== null) {
        await this.taskService.updateTask(Number(this.editId), {
          ...taskRequest,
          description: this.newTask.description.trim() || null,
          due_date: taskRequest.due_date ?? null,
          category_id: this.newTask.category_id,
          task_type: taskRequest.task_type ?? null,
          tags: [...this.newTask.tags],
        });
      } else {
        await this.taskService.createTask(taskRequest);
      }
      await this.router.navigateByUrl(this.returnUrl, { replaceUrl: true });
      
    } catch {
      this.saveError = 'No se pudo guardar la tarea. Lo que escribiste sigue aquí; comprueba la conexión y vuelve a intentarlo.';
    } finally {
      this.isLoading = false;
    }
  }

  toggleTag(tagValue: string) {
    const index = this.newTask.tags.indexOf(tagValue);
    if (index === -1) {
      this.newTask.tags.push(tagValue);
    } else {
      this.newTask.tags.splice(index, 1);
    }
  }

  isTagSelected(tagValue: string): boolean {
    return this.newTask.tags.includes(tagValue);
  }

  getTaskTypeDescription(typeValue: string): string {
    const type = this.taskTypes.find(t => t.value === typeValue);
    return type ? type.description : '';
  }
}