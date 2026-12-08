import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular/standalone';
import { QuadrantInfoComponent } from './quadrant-info.component';

describe('QuadrantInfoComponent', () => {
  let fixture: ComponentFixture<QuadrantInfoComponent>;
  let dismiss: jasmine.Spy;

  beforeEach(async () => {
    dismiss = jasmine.createSpy('dismiss').and.resolveTo(true);
    await TestBed.configureTestingModule({
      imports: [QuadrantInfoComponent],
      providers: [{ provide: ModalController, useValue: { dismiss } }],
    }).compileComponents();

    fixture = TestBed.createComponent(QuadrantInfoComponent);
    fixture.detectChanges();
  });

  it('closes the quadrant information modal', () => {
    fixture.componentInstance.dismiss();

    expect(dismiss).toHaveBeenCalledOnceWith();
  });
});
