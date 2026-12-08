import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlertController, ModalController, ToastController } from '@ionic/angular/standalone';
import { of } from 'rxjs';
import { EisenhowerService } from '../../services/eisenhower.service';
import { QuadrantInfoComponent } from './components/quadrant-info/quadrant-info.component';
import { EisenhowerPage } from './eisenhower.page';

describe('EisenhowerPage', () => {
  let fixture: ComponentFixture<EisenhowerPage>;
  let create: jasmine.Spy;
  let present: jasmine.Spy;

  beforeEach(async () => {
    present = jasmine.createSpy('present').and.resolveTo(undefined);
    create = jasmine.createSpy('create').and.resolveTo({ present });
    await TestBed.configureTestingModule({
      imports: [EisenhowerPage],
      providers: [
        { provide: ModalController, useValue: { create } },
        { provide: AlertController, useValue: {} },
        { provide: ToastController, useValue: {} },
        {
          provide: EisenhowerService,
          useValue: {
            matrixTasks$: of({ quadrant1: [], quadrant2: [], quadrant3: [], quadrant4: [] }),
            overdueTasks$: of([]),
            loading$: of(false),
            refreshMatrix: jasmine.createSpy('refreshMatrix').and.resolveTo(undefined),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EisenhowerPage);
    fixture.detectChanges();
  });

  it('presents the information modal for the selected quadrant', async () => {
    await fixture.componentInstance.showQuadrantInfo(2, new Event('click'));

    expect(create).toHaveBeenCalledOnceWith(jasmine.objectContaining({
      component: QuadrantInfoComponent,
      componentProps: { quadrantNumber: 2 },
    }));
    expect(present).toHaveBeenCalledTimes(1);
  });
});
