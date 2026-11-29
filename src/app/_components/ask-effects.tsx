'use client';

import { useSmartLines, useAskStatus } from '@/features/ask/use-smart-lines';
import { useTimerStore } from '@/features/timer/store';

/**
 * App-wide Ask Mochi wiring: checks once whether Gemini is set up, and asks for a fresh batch of
 * bubble lines when a focus session starts or the current task changes.
 */
export function AskEffects() {
  useAskStatus();
  const focusRunning = useTimerStore((s) => s.status === 'running' && s.mode === 'focus');
  const taskId = useTimerStore((s) => s.activeTaskId);
  useSmartLines(focusRunning || taskId ? `${focusRunning ? 'focus' : 'idle'}|${taskId ?? ''}` : null);
  return null;
}
