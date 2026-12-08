import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router, RouterLink } from '@angular/router';
import { MethodologiesPage } from './methodologies.page';

describe('MethodologiesPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MethodologiesPage],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('builds the navigation links for the available methodologies', () => {
    const fixture = TestBed.createComponent(MethodologiesPage);
    fixture.detectChanges();

    const router = TestBed.inject(Router);
    const links = fixture.debugElement.queryAll(By.directive(RouterLink)).map(element => {
      const urlTree = element.injector.get(RouterLink).urlTree;
      return urlTree === null ? null : router.serializeUrl(urlTree);
    });

    expect(links).toEqual([
      '/tabs/methodologies/pomodoro',
      '/tabs/methodologies/three-three-three',
      '/tabs/methodologies/eat-frog',
    ]);
  });
});
