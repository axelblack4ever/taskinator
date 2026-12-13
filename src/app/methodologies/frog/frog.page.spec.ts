import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { IonRefresher, provideIonicAngular } from '@ionic/angular/standalone';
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
  it('reloads pending frogs from an empty screen when Ionic emits ionRefresh', async () => {
    getFrogTasks.and.resolveTo([]);
    await page.loadFrogTasks();
    fixture.detectChanges();
    expect(page.currentFrog).toBeNull();

    const refresher = fixture.debugElement.query(By.directive(IonRefresher));
    const finish = spyOn(refresher.injector.get(IonRefresher), 'complete').and.resolveTo(undefined);
    getFrogTasks.and.resolveTo([second]);
    getFrogTasks.calls.reset();
    refresher.nativeElement.dispatchEvent(new CustomEvent('ionRefresh', { bubbles: true }));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(getFrogTasks).toHaveBeenCalledTimes(1);
    expect(finish).toHaveBeenCalledTimes(1);
    expect(fixture.nativeElement.querySelector('h2')?.textContent).toBe(second.title);
  });

  it('removes a frog completed elsewhere when refreshing', async () => {
    const finish = jasmine.createSpy().and.resolveTo(undefined);
    getFrogTasks.and.resolveTo([second]);

    await page.refreshFrogs({ complete: finish });

    expect(page.frogTasks).toEqual([second]);
    expect(page.currentFrog).toEqual(second);
    expect(finish).toHaveBeenCalledTimes(1);
  });

  it('preserves the current frog and the rotation limit across refreshes', async () => {
    await page.rotateFrog();
    const updatedSecond = { ...second, title: 'Rana actualizada' };
    getFrogTasks.and.resolveTo([first, updatedSecond]);

    await page.refreshFrogs({ complete: jasmine.createSpy().and.resolveTo(undefined) });

    expect(page.currentFrog).toEqual(updatedSecond);
    expect(page.rotationsLeft).toBe(2);
    await page.rotateFrog();
    expect(page.currentFrog).toEqual(first);
  });

  it('stops the refresher and retains existing frogs when the reload fails', async () => {
    spyOn(console, 'error');
    const finish = jasmine.createSpy().and.resolveTo(undefined);
    getFrogTasks.and.rejectWith(new Error('reload failed'));

    await page.refreshFrogs({ complete: finish });

    expect(page.frogTasks).toEqual([first, second]);
    expect(page.currentFrog).toEqual(first);
    expect(page.loadingFrogs).toBeFalse();
    expect(finish).toHaveBeenCalledTimes(1);
  });
});
