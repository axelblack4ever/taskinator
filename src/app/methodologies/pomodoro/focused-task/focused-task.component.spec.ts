import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { of } from 'rxjs';
import { FocusedTaskService } from '../../../services/focused-task.service';

import { FocusedTaskComponent } from './focused-task.component';

describe('FocusedTaskComponent', () => {
  let component: FocusedTaskComponent;
  let fixture: ComponentFixture<FocusedTaskComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FocusedTaskComponent, IonicModule.forRoot()],
      providers: [{
        provide: FocusedTaskService,
        useValue: {
          focusedTask$: of(null),
          getAvailableTasks: () => of([]),
          refreshTasks: async () => {},
        },
      }],
    }).compileComponents();

    fixture = TestBed.createComponent(FocusedTaskComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
