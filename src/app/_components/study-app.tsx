'use client';

import { useEffect, useMemo, useState } from 'react';
import { PixelCard } from '@/components/ui/pixel-card';
import { deriveMascotState, pickMessage } from '@/features/mascot/state';
import { useMascotStore } from '@/features/mascot/store';
import { useCompanion } from '@/features/mascot/use-companion';
import { MiffyRoom } from './miffy-room';
import { AskMiffy, askTitle } from './ask-miffy';
import { contextKey } from '@/features/ask/context';
import { useAskStore } from '@/features/ask/store';
import { useExamStore } from '@/features/exam/store';
import { useSettingsStore } from '@/features/settings/store';
import { AmbientMixer } from '@/features/sound/components/ambient-mixer';
import { MusicPlayer } from '@/features/music/components/music-player';
import { completedFocusToday, dayKey } from '@/features/stats/aggregate';
import { useStatsStore } from '@/features/stats/store';
import { TaskList } from '@/features/tasks/components/task-list';
import { useTasksStore } from '@/features/tasks/store';
import { CurrentTaskPicker } from '@/features/timer/components/current-task-picker';
import { CycleHearts } from '@/features/timer/components/cycle-hearts';
import { ModePicker } from '@/features/timer/components/mode-picker';
import { TimerControls } from '@/features/timer/components/timer-controls';
import { TimerDisplay } from '@/features/timer/components/timer-display';
import { useTimerStore } from '@/features/timer/store';
import { useTimer } from '@/features/timer/use-timer';
import { unlockAudio } from '@/lib/audio/audio-manager';

const MESSAGE_ROTATE_MS = 20_000;

function isTypingTarget(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  return t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName);
}

/** The main study screen: Miffy's room, the timer, tasks, and the sound mixer. */
export function StudyApp() {
  const timer = useTimer();
  const actions = useTimerStore.getState();
  const sessions = useStatsStore((s) => s.sessions);
  const dailyGoal = useSettingsStore((s) => s.dailyGoalMinutes);
  const tasks = useTasksStore((s) => s.tasks);
  const exam = useExamStore((s) => s.exam);
  const smartLines = useSettingsStore((s) => s.smartLines);
  const companion = useCompanion();
  const aiLines = useAskStore((s) => s.lines);
  const { celebrateUntil, waveUntil, happyUntil, munchUntil, override, at } = useMascotStore();
  const [rotate, setRotate] = useState(0);
  const [wallNow, setWallNow] = useState(() => Date.now());

  // hello wave on the first visit of the day
  useEffect(() => {
    const now = Date.now();
    const today = dayKey(now);
    if (useStatsStore.getState().lastWaveDay !== today) {
      useStatsStore.getState().markWaved(today);
      useMascotStore.getState().wave(now);
    }
  }, []);

  // gently rotate idle messages (and refresh the wall clock for the window sprite)
  useEffect(() => {
    const id = window.setInterval(() => {
      setRotate((r) => r + 1);
      setWallNow(Date.now());
    }, MESSAGE_ROTATE_MS);
    return () => window.clearInterval(id);
  }, []);

  // re-render when a temporary mascot state (celebrate / wave / message) expires
  useEffect(() => {
    const until = Math.max(celebrateUntil, waveUntil, happyUntil, munchUntil, override?.until ?? 0);
    const delay = until - Date.now();
    if (delay <= 0) return;
    const id = window.setTimeout(() => setWallNow(Date.now()), delay + 20);
    return () => window.clearTimeout(id);
  }, [celebrateUntil, waveUntil, happyUntil, munchUntil, override]);

  // keyboard: Space start/pause, S skip, R reset
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (isTypingTarget(e.target) || document.querySelector('dialog[open]')) return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (e.code === 'Space') {
        if (target?.closest('button, a, [role="switch"], [role="checkbox"], [role="radio"]')) return;
        e.preventDefault();
        unlockAudio();
        useTimerStore.getState().toggle();
      } else if (e.key === 's' || e.key === 'S') {
        useTimerStore.getState().skip();
      } else if (e.key === 'r' || e.key === 'R') {
        useTimerStore.getState().reset();
      } else if (e.key === '/') {
        const box = document.querySelector<HTMLTextAreaElement>('[data-ask-box]');
        if (box && !box.disabled) {
          e.preventDefault();
          box.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const now = Math.max(timer.now, wallNow, at);
  const mascotState = deriveMascotState({
    status: timer.status,
    mode: timer.mode,
    now,
    celebrateUntil,
    waveUntil,
    happyUntil,
    munchUntil,
    hour: new Date(now).getHours(),
  });

  const activeTask = tasks.find((t) => t.id === timer.activeTaskId);
  // Gemini-written lines for this task/course/exam, if a batch exists and still fits (features/ask)
  const aiKey = contextKey(
    {
      localTime: '',
      mode: timer.mode,
      status: timer.status,
      task: activeTask?.title,
      course: activeTask?.tag?.name,
      exam: exam ? { name: exam.name, daysLeft: 0 } : undefined,
      sessionsToday: 0,
      minutesToday: 0,
    },
    companion.id,
  );
  const aiBatch = smartLines && aiLines?.contextKey === aiKey ? aiLines.lines : undefined;

  const message = useMemo(() => {
    if (override && override.until > now) return override.text;
    if (mascotState === 'idle' && timer.status === 'paused')
      return pickMessage('paused', rotate, undefined, companion.id);
    const pool =
      mascotState === 'focus' || mascotState === 'break' || mascotState === 'idle' ? aiBatch?.[mascotState] : undefined;
    return pickMessage(mascotState, rotate + timer.cycleCount, pool, companion.id);
  }, [override, now, mascotState, timer.status, rotate, timer.cycleCount, aiBatch, companion.id]);

  const today = completedFocusToday(sessions, now);
  const minutesToday = today.reduce((m, s) => m + s.durationMs / 60_000, 0);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-8">
          <PixelCard title={`${companion.name.toLowerCase()}.room`} icon="✿" bodyClassName="p-0" labelId="room-title">
            <MiffyRoom
              state={mascotState}
              message={message}
              sessionsToday={today.length}
              minutesToday={minutesToday}
              dailyGoal={dailyGoal}
              now={now}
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
          <PixelCard title="to-do.txt" icon="✎" labelId="tasks-title">
            <TaskList activeTaskId={timer.activeTaskId} onSetCurrent={actions.setActiveTask} />
          </PixelCard>
        </div>

        <div className="flex flex-col gap-8">
          <PixelCard title={askTitle(companion.name)} icon="?" labelId="ask-title">
            <AskMiffy />
          </PixelCard>
          <PixelCard title="sounds.mix" icon="♪" labelId="sounds-title">
            <AmbientMixer />
          </PixelCard>
          <PixelCard title="cassette.fm" icon="♫" labelId="music-title">
            <MusicPlayer mode={timer.mode} status={timer.status} />
          </PixelCard>
        </div>
      </div>
    </div>
  );
}
