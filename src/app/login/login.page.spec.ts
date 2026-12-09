import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ToastController } from '@ionic/angular/standalone';
import { of } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { LoginPage, safeReturnPath } from './login.page';

describe('LoginPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [
        provideRouter([{ path: 'login', component: LoginPage }]),
        { provide: AuthService, useValue: { isAuthenticated: () => of(false) } },
        { provide: ToastController, useValue: {} },
      ],
    }).compileComponents();
  });

  it('reads the redirect destination from the query string', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/login?redirectUrl=%2Ftabs%2Ftoday%3Ffilter%3Doverdue', LoginPage);

    expect(page.redirectUrl).toBe('/tabs/today?filter=overdue');
  });
});

describe('safeReturnPath', () => {
  it('allows local tab pages and rejects foreign or ambiguous destinations', () => {
    expect(safeReturnPath('/tabs/tasks/42/edit?from=tasks')).toBe('/tabs/tasks/42/edit?from=tasks');
    for (const candidate of ['https://outside.invalid', '//outside.invalid', '/tabs/../login', '/tabs/%2e%2e/login', '/tabs/(reset-password)', '/reset-password']) {
      expect(safeReturnPath(candidate)).toBe('/tabs/today');
    }
  });
});
