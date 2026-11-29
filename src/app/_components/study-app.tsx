'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { deriveMascotState, pickMessage } from '@/features/mascot/state';
import { playChime, unlockAudio } from '@/lib/audio/audio-manager';
import { AmbientMixer } from '@/features/sound/components/ambient-mixer';
import { AudioSync } from '@/features/sound/components/audio-sync';
import { notify } from '@/lib/notifications';
import { MODE_LABEL } from '@/features/timer/engine';
import { useTimer } from '@/features/timer/use-timer';
import { useAppReady } from '@/app/_components/hydrate-stores';
import { useSettingsStore } from '@/features/settings/store';
import { completedFocusToday, dayKey, useStatsStore } from '@/features/stats/store';
import { useTimerStore } from '@/features/timer/store';
import { useTasksStore } from '@/features/tasks/store';
import { PixelCard } from '@/components/ui/pixel-card';
import { PixelButton } from '@/components/ui/pixel-button';
import { MochiScene } from '@/features/mascot/components/mochi-scene';
import { SettingsDrawer } from '@/features/settings/components/settings-drawer';
import { ThemePicker } from '@/features/settings/components/theme-picker';
import { TaskList } from '@/features/tasks/components/task-list';
import { CurrentTaskPicker } from '@/features/timer/components/current-task-picker';
import { CycleHearts } from '@/features/timer/components/cycle-hearts';
import { ModePicker } from '@/features/timer/components/mode-picker';
import { TimerControls } from '@/features/timer/components/timer-controls';
import { TimerDisplay } from '@/features/timer/components/timer-display';

const CELEBRATE_MS = 4500;
const WAVE_MS = 4000;
const MESSAGE_ROTATE_MS = 20_000;

function isTypingTarget(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  return t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName);
}

export function StudyApp() {
  const ready = useAppReady((s) => s.ready);
  if (!ready) return <Loading />;
  return <Study />;
}

function Loading() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <p className="animate-float font-press text-xs text-text-soft">mochi is waking up…</p>
    </div>
  );
}

function Study() {
  const timer = useTimer();
  const actions = useTimerStore.getState();
  const signal = useTimerStore((s) => s.signal);
  const sessions = useStatsStore((s) => s.sessions);
  const lastWaveDay = useStatsStore((s) => s.lastWaveDay);
  const sound = useSettingsStore((s) => s.sound);
  const notificationsOn = useSettingsStore((s) => s.notifications);
  const dailyGoal = useSettingsStore((s) => s.dailyGoalMinutes);
  const tasks = useTasksStore((s) => s.tasks);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [celebrateUntil, setCelebrateUntil] = useState(0);
  const [waveUntil, setWaveUntil] = useState(0);
  const [override, setOverride] = useState<{ text: string; until: number } | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [rotate, setRotate] = useState(0);
  const [wallNow, setWallNow] = useState(() => Date.now());

  // hello wave on the first visit of the day
  useEffect(() => {
    const now = Date.now();
    const today = dayKey(now);
    if (lastWaveDay !== today) {
      useStatsStore.getState().markWaved(today);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot greeting on mount
      setWaveUntil(now + WAVE_MS);
      setWallNow(now);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // gently rotate idle messages
  useEffect(() => {
    const id = window.setInterval(() => {
      setRotate((r) => r + 1);
      setWallNow(Date.now());
    }, MESSAGE_ROTATE_MS);
    return () => window.clearInterval(id);
  }, []);

  // react to session events: chime, notification, mascot, screen reader
  const lastSeq = useRef(signal?.seq ?? 0);
  useEffect(() => {
    if (!signal || signal.seq === lastSeq.current) return;
    lastSeq.current = signal.seq;
    const { event } = signal;
    const now = Date.now();
    if (event.kind === 'completed') {
      const next = MODE_LABEL[useTimerStore.getState().mode];
      const title = event.mode === 'focus' ? 'Focus session complete! ♡' : 'Break’s over!';
      const body = event.mode === 'focus' ? `Time for a ${next.toLowerCase()}.` : 'Ready for another focus session?';
      if (sound.enabled) playChime(sound.chime, sound.master, sound.ducking);
      if (notificationsOn) notify(title, body);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reacting to an external timer event
      setAnnouncement(`${title} ${body}`);
      if (event.mode === 'focus') setCelebrateUntil(now + CELEBRATE_MS);
      setOverride(null);
      setWallNow(now);
    } else if (event.kind === 'abandoned' && event.mode === 'focus') {
      setOverride({ text: pickMessage('abandoned', 0), until: now + 8000 });
      setWallNow(now);
    }
  }, [signal, sound, notificationsOn]);

  // keyboard: Space start/pause, S skip, R reset
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (isTypingTarget(e.target) || document.querySelector('dialog[open]')) return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (e.code === 'Space') {
        if (target?.closest('button, [role="switch"], [role="checkbox"], [role="radio"]')) return;
        e.preventDefault();
        unlockAudio();
        useTimerStore.getState().toggle();
      } else if (e.key === 's' || e.key === 'S') {
        useTimerStore.getState().skip();
      } else if (e.key === 'r' || e.key === 'R') {
        useTimerStore.getState().reset();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // wall clock for the mascot: advanced by the timer's ticks while running, and
  // by a one-shot timeout when a temporary state (celebrate/wave/message) expires
  useEffect(() => {
    const until = Math.max(celebrateUntil, waveUntil, override?.until ?? 0);
    const delay = until - Date.now();
    if (delay <= 0) return;
    const id = window.setTimeout(() => setWallNow(Date.now()), delay + 20);
    return () => window.clearTimeout(id);
  }, [celebrateUntil, waveUntil, override]);

  const now = Math.max(timer.now, wallNow);
  const mascotState = deriveMascotState({
    status: timer.status,
    mode: timer.mode,
    now,
    celebrateUntil,
    waveUntil,
  });

  const message = useMemo(() => {
    if (override && override.until > now) return override.text;
    if (mascotState === 'idle' && timer.status === 'paused') return pickMessage('paused', rotate);
    return pickMessage(mascotState, rotate + (timer.cycleCount ?? 0));
  }, [override, now, mascotState, timer.status, rotate, timer.cycleCount]);

  const today = completedFocusToday(sessions, now);
  const minutesToday = today.reduce((m, s) => m + s.durationMs / 60_000, 0);
  const activeTask = tasks.find((t) => t.id === timer.activeTaskId);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="flex items-center gap-3">
          <span className="pixel-border-sm bg-accent px-2 py-1 font-press text-sm text-accent-text">mochi</span>
          <span className="font-pixel text-3xl">study ♡</span>
        </h1>
        <div className="flex items-center gap-5">
          <ThemePicker size="sm" />
          <PixelButton icon="gear" onClick={() => setSettingsOpen(true)} aria-label="Open settings">
            <span className="hidden sm:inline">settings</span>
          </PixelButton>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-8">
          <PixelCard title="mochi.room" icon="✿" bodyClassName="p-0" labelId="room-title">
            <MochiScene
              state={mascotState}
              message={message}
              sessionsToday={today.length}
              minutesToday={minutesToday}
              dailyGoal={dailyGoal}
            />
          </PixelCard>

          <PixelCard title="timer.exe" icon="◷" labelId="timer-title">
            <div className="flex flex-col items-center gap-6 py-2">
              <ModePicker mode={timer.mode} onChange={actions.setMode} />
              <TimerDisplay clock={timer.clock} mode={timer.mode} status={timer.status} progress={timer.progress} />
              <TimerControls
                status={timer.status}
                onToggle={() => {
                  unlockAudio();
                  actions.toggle();
                }}
                onReset={actions.reset}
                onSkip={actions.skip}
              />
              <div className="flex w-full flex-col items-center gap-4">
                <CycleHearts cycleCount={timer.cycleCount} every={timer.config.longBreakEvery} />
                <CurrentTaskPicker activeTaskId={timer.activeTaskId} onChange={actions.setActiveTask} />
                {activeTask && timer.status === 'running' && timer.mode === 'focus' && (
                  <p className="text-center text-text-soft">
                    focusing on <strong className="text-text">{activeTask.title}</strong>
                  </p>
                )}
              </div>
            </div>
          </PixelCard>
        </div>

        <div className="flex flex-col gap-8">
          <PixelCard title="to-do.txt" icon="✎" labelId="tasks-title">
            <TaskList activeTaskId={timer.activeTaskId} onSetCurrent={actions.setActiveTask} />
          </PixelCard>
          <PixelCard title="sounds.mix" icon="♪" labelId="sounds-title">
            <AmbientMixer />
          </PixelCard>
        </div>
      </div>

      <footer className="pb-4 text-center text-base text-text-soft">Space starts or pauses, S skips, R resets.</footer>

      <p className="sr-only" role="status" aria-live="assertive" data-testid="announcer">
        {announcement}
      </p>
      <SettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <AudioSync />
    </div>
  );
}
