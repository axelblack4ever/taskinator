import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideIonicAngular } from '@ionic/angular/standalone';
import { TaskDetailResponse, TaskPriority } from '../../models/task.model';
import { TaskService } from '../../services/task.service';
import { EatTheFrogPage } from './frog.page';

describe('EatTheFrogPage', () => {
  let fixture: ComponentFixture<EatTheFrogPage>;
  let page: EatTheFrogPage;
  let getFrogTasks: jasmine.Spy;
  let complete: jasmine.Spy;

  const frog = (id: number, title: string): TaskDetailResponse => ({
    id, title, completed: false, priority: TaskPriority.Low,
    is_important: false, is_frog: true
  });
  const first = frog(1, 'Primera rana de prueba');
  const second = frog(2, 'Segunda rana de prueba');

  beforeEach(async () => {
    getFrogTasks = jasmine.createSpy('getFrogTasks').and.resolveTo([first, second]);
    complete = jasmine.createSpy('toggleTaskCompletion').and.resolveTo(undefined);
    await TestBed.configureTestingModule({
      imports: [EatTheFrogPage],
      providers: [
        provideIonicAngular({ animated: false }),
        { provide: TaskService, useValue: { getFrogTasks, toggleTaskCompletion: complete } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EatTheFrogPage);
    page = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('presents the real alert from Completar and reveals the next frog after Sí', async () => {
    const host: HTMLElement = fixture.nativeElement;
    const alert = host.querySelector('ion-alert')!;
    const presented = new Promise<void>(resolve =>
      alert.addEventListener('ionAlertDidPresent', () => resolve(), { once: true })
    );
    host.querySelector<HTMLElement>('ion-button')!.click();
    await fixture.whenStable();
    fixture.detectChanges();
    await presented;

    expect(complete).toHaveBeenCalledOnceWith(1, true);
    expect(alert.textContent).toContain('¿Quieres comerte otra rana?');

    const dismissed = new Promise<void>(resolve =>
      alert.addEventListener('ionAlertDidDismiss', () => resolve(), { once: true })
    );
    const confirmButton = Array.from(alert.querySelectorAll('button'))
      .find(button => button.textContent?.trim() === 'Sí');
    expect(confirmButton).toBeDefined();
    confirmButton!.click();
    await dismissed;
    fixture.detectChanges();

    expect(page.nextFrogPromptOpen).toBeFalse();
    expect(alert.classList.contains('overlay-hidden')).toBeTrue();
    expect(host.querySelector('h2')?.textContent).toBe(second.title);
  });

  it('shows the empty state directly after completing the last frog', async () => {
    getFrogTasks.and.resolveTo([first]);
    await page.loadFrogTasks();
    await page.completeCurrentFrog();
    fixture.detectChanges();

    expect(complete).toHaveBeenCalledOnceWith(1, true);
    expect(page.currentFrog).toBeNull();
    expect(page.nextFrogPromptOpen).toBeFalse();
    expect(fixture.nativeElement.textContent).toContain('Has acabado con la plaga de ranas');
  });

  it('lets the user stop and later resume without restoring the completed task', async () => {
    await page.completeCurrentFrog();
    page.onNextFrogDismiss('cancel');

    expect(page.nextFrogPromptOpen).toBeFalse();
    expect(page.completedForNow).toBeTrue();
    expect(page.frogTasks).toEqual([second]);

    page.resumeFrog();
    expect(page.completedForNow).toBeFalse();
    expect(page.currentFrog).toEqual(second);
  });

  it('keeps the original frog and does not open a prompt when saving fails', async () => {
    spyOn(console, 'error');
    complete.and.rejectWith(new Error('save failed'));

    await page.completeCurrentFrog();

    expect(page.currentFrog).toEqual(first);
    expect(page.nextFrogPromptOpen).toBeFalse();
    expect(page.completing).toBeFalse();
  });

  it('only writes once while completion is pending', async () => {
    await Promise.all([page.completeCurrentFrog(), page.completeCurrentFrog()]);
    expect(complete).toHaveBeenCalledOnceWith(1, true);
  });
});
