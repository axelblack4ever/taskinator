import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonAlert, ModalController } from '@ionic/angular/standalone';
import { TaskService } from '../../services/task.service';
import { EatTheFrogPage } from './frog.page';

describe('EatTheFrogPage', () => {
  let fixture: ComponentFixture<EatTheFrogPage>;
  let create: jasmine.Spy;
  let present: jasmine.Spy;
  let getFrogTasks: jasmine.Spy;

  beforeEach(async () => {
    getFrogTasks = jasmine.createSpy('getFrogTasks').and.resolveTo([]);
    present = jasmine.createSpy('present').and.resolveTo(undefined);
    create = jasmine.createSpy('create').and.resolveTo({
      present,
      onDidDismiss: jasmine.createSpy('onDidDismiss').and.resolveTo({ role: 'confirm' }),
    });
    await TestBed.configureTestingModule({
      imports: [EatTheFrogPage],
      providers: [
        { provide: ModalController, useValue: { create } },
        { provide: TaskService, useValue: { getFrogTasks } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EatTheFrogPage);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('presents the next-task modal and reloads tasks on confirmation', async () => {
    getFrogTasks.calls.reset();

    await fixture.componentInstance.showNextFrogModal();

    expect(create).toHaveBeenCalledOnceWith(jasmine.objectContaining({ component: IonAlert }));
    expect(present).toHaveBeenCalledTimes(1);
    expect(getFrogTasks).toHaveBeenCalledTimes(1);
  });
});
