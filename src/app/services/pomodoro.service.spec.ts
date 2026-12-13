import { fakeAsync, TestBed, tick } from '@angular/core/testing';

import { PomodoroService, PomodoroState } from './pomodoro.service';

describe('PomodoroService', () => {
  let service: PomodoroService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PomodoroService);
    spyOn(HTMLMediaElement.prototype, 'play').and.resolveTo();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  for (const phase of [PomodoroState.WORK, PomodoroState.SHORT_BREAK, PomodoroState.LONG_BREAK] as const) {
    it(`resumes ${phase} with its remaining time, even after repeated pauses`, fakeAsync(() => {
      service.updateSettings({ longBreakInterval: phase === PomodoroState.LONG_BREAK ? 1 : 4 });
      service.startTimer();
      if (phase !== PomodoroState.WORK) service.skipToNext();
      expect(service.currentStatus.state).toBe(phase);
      tick(2000);
      const before = service.currentStatus;
      try {
        service.pauseTimer();
        expect(service.currentStatus.state).toBe(PomodoroState.PAUSED);
        tick(3000);
        service.pauseTimer();
        expect(service.currentStatus.timeRemaining).toBe(before.timeRemaining);
        service.startTimer();
        expect(service.currentStatus).toEqual(before);
        tick(1000);
        expect(service.currentStatus.timeRemaining).toBe(before.timeRemaining - 1);
      } finally {
        service.resetTimer();
      }
    }));
  }

  it('returns to work after a resumed break without adding a completed Pomodoro', fakeAsync(() => {
    service.updateSettings({ shortBreakDuration: 2 });
    service.startTimer();
    service.skipToNext();
    tick(1000);
    service.pauseTimer();
    try {
      service.startTimer();
      tick(2000);
      expect(service.currentStatus.state).toBe(PomodoroState.WORK);
      expect(service.currentStatus.pomodorosCompleted).toBe(1);
      expect(service.currentStatus.currentCycle).toBe(2);
    } finally {
      service.resetTimer();
    }
  }));

  it('skips from the actual phase while paused and starts fresh after reset', fakeAsync(() => {
    service.startTimer();
    try {
      service.pauseTimer();
      service.skipToNext();
      expect(service.currentStatus.state).toBe(PomodoroState.SHORT_BREAK);
      service.pauseTimer();
      service.resetTimer();
      service.startTimer();
      expect(service.currentStatus.state).toBe(PomodoroState.WORK);
      expect(service.currentStatus.pomodorosCompleted).toBe(0);
    } finally {
      service.resetTimer();
    }
  }));
});
