import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ErrorAlertComponent } from './error-alert.component';

describe('ErrorAlertComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ErrorAlertComponent],
    }).compileComponents();
  });

  it('renders the error message when automatic dismissal is disabled', () => {
    const fixture = TestBed.createComponent(ErrorAlertComponent);
    fixture.componentRef.setInput('autoDismiss', false);
    fixture.componentRef.setInput('message', 'Could not load tasks');
    fixture.detectChanges();

    const alert = fixture.nativeElement.querySelector('.error-alert');
    expect(alert?.textContent).toContain('Could not load tasks');
  });

  it('removes the alert after the default eight-second delay', fakeAsync(() => {
    const fixture = TestBed.createComponent(ErrorAlertComponent);
    fixture.detectChanges();

    tick(7999);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.error-alert')).not.toBeNull();

    tick(1);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.error-alert')).toBeNull();
  }));
});
