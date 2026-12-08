import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { PomodoroProgressComponent } from './pomodoro-progress.component';

describe('PomodoroProgressComponent', () => {
  let component: PomodoroProgressComponent;
  let fixture: ComponentFixture<PomodoroProgressComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PomodoroProgressComponent, IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(PomodoroProgressComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
