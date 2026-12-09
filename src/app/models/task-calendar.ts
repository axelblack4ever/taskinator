import type { Task } from './task.model';

export function localCalendarDay(now = new Date()): string {
  const part = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${part(now.getMonth() + 1)}-${part(now.getDate())}`;
}

export function isOverdue(task: Pick<Task, 'completed' | 'due_date'>, day: string): boolean {
  return !task.completed && !!task.due_date && task.due_date < day;
}
