'use client';

import { useState } from 'react';
import { playChime, unlockAudio } from '@/lib/audio/audio-manager';
import { CHIMES, CHIME_LABEL } from '@/features/sound/channels';
import { notificationsSupported, requestNotificationPermission } from '@/lib/notifications';
import { PRESETS, useSettingsStore } from '@/features/settings/store';
import type { Mode } from '@/features/timer/engine';
import { PixelButton } from '@/components/ui/pixel-button';
import { PixelModal } from '@/components/ui/pixel-modal';
import { PixelSlider } from '@/components/ui/pixel-slider';
import { PixelToggle } from '@/components/ui/pixel-toggle';
import { ThemePicker } from '@/features/settings/components/theme-picker';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-4 border-t-4 border-dashed border-line/30 pt-4 first:border-0 first:pt-0">
      <legend className="mb-1 text-lg">{title}</legend>
      {children}
    </fieldset>
  );
}

function MinutesInput({ mode, label }: { mode: Mode; label: string }) {
  const value = useSettingsStore((s) => s.durations[mode]);
  const setDurations = useSettingsStore((s) => s.setDurations);
  const [draft, setDraft] = useState(String(value));
  const [lastValue, setLastValue] = useState(value);
  if (value !== lastValue) {
    // a preset changed it: sync the field
    setLastValue(value);
    setDraft(String(value));
  }
  return (
    <label className="flex flex-col gap-1">
      <span>{label}</span>
      <input
        type="number"
        inputMode="decimal"
        min={0.1}
        max={240}
        step="any"
        value={draft}
        data-testid={`minutes-${mode}`}
        onChange={(e) => {
          setDraft(e.target.value);
          const n = Number(e.target.value);
          if (Number.isFinite(n) && n >= 0.1 && n <= 240) setDurations({ [mode]: n });
        }}
        onBlur={() => setDraft(String(value))}
        className="pixel-inset w-full bg-paper-2 px-2 py-1 text-base text-text tabular-nums"
      />
    </label>
  );
}

export function SettingsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useSettingsStore();
  const [notifNote, setNotifNote] = useState<string | null>(null);

  const activePreset = PRESETS.find(
    (p) =>
      p.durations.focus === s.durations.focus &&
      p.durations.short === s.durations.short &&
      p.durations.long === s.durations.long,
  )?.id;

  return (
    <PixelModal open={open} onClose={onClose} title="settings" variant="drawer">
      <div className="flex flex-col gap-6">
        <Section title="Theme">
          <ThemePicker />
        </Section>

        <Section title="Timer">
          <div className="flex flex-wrap gap-3" role="group" aria-label="Presets">
            {PRESETS.map((p) => (
              <PixelButton
                key={p.id}
                size="sm"
                variant={activePreset === p.id ? 'primary' : 'secondary'}
                aria-pressed={activePreset === p.id}
                onClick={() => s.setDurations(p.durations)}
              >
                {p.label}
              </PixelButton>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3">
            <MinutesInput mode="focus" label="Focus" />
            <MinutesInput mode="short" label="Short" />
            <MinutesInput mode="long" label="Long" />
          </div>
          <p className="-mt-2 text-sm text-text-soft">Minutes. Changes apply to the next session.</p>
          <PixelSlider
            label="Long break every"
            min={2}
            max={8}
            value={s.longBreakEvery}
            onChange={(v) => s.update({ longBreakEvery: v })}
            format={(v) => `${v} sessions`}
          />
          <PixelToggle
            id="autostart"
            label="Auto-start next session"
            checked={s.autoStartNext}
            onChange={(v) => s.update({ autoStartNext: v })}
          />
        </Section>

        <Section title="Sound">
          <PixelToggle
            id="sound"
            label="Chime when a session ends"
            checked={s.sound.enabled}
            onChange={(v) => s.update({ sound: { ...s.sound, enabled: v } })}
          />
          <PixelSlider
            label="Volume"
            min={0}
            max={100}
            value={Math.round(s.sound.master * 100)}
            onChange={(v) => s.update({ sound: { ...s.sound, master: v / 100 } })}
            format={(v) => `${v}%`}
          />
          <div className="flex flex-col gap-2">
            <span>Chime</span>
            <div role="radiogroup" aria-label="Chime sound" className="flex flex-wrap gap-3">
              {CHIMES.map((c) => (
                <PixelButton
                  key={c}
                  size="sm"
                  role="radio"
                  aria-checked={s.sound.chime === c}
                  variant={s.sound.chime === c ? 'primary' : 'secondary'}
                  icon={s.sound.chime === c ? 'bell' : undefined}
                  onClick={() => {
                    unlockAudio();
                    s.update({ sound: { ...s.sound, chime: c } });
                    playChime(c, s.sound.master, false);
                  }}
                >
                  {CHIME_LABEL[c]}
                </PixelButton>
              ))}
            </div>
          </div>
          <PixelToggle
            id="ducking"
            label="Lower ambience during the chime"
            checked={s.sound.ducking}
            onChange={(v) => s.update({ sound: { ...s.sound, ducking: v } })}
          />
        </Section>

        <Section title="Notifications">
          <PixelToggle
            id="notifs"
            label="Notify when a session ends"
            description="Handy when Mochi is in a background tab."
            checked={s.notifications}
            onChange={async (v) => {
              setNotifNote(null);
              if (!v) return s.update({ notifications: false });
              if (!notificationsSupported()) return setNotifNote('This browser doesn’t support notifications.');
              const ok = await requestNotificationPermission();
              s.update({ notifications: ok });
              if (!ok) setNotifNote('Permission was blocked. You can allow it in your browser’s site settings.');
            }}
          />
          {notifNote && <p className="text-sm text-text-soft">{notifNote}</p>}
        </Section>

        <Section title="Daily goal">
          <PixelSlider
            label="Focus minutes per day"
            min={0}
            max={480}
            step={15}
            value={s.dailyGoalMinutes}
            onChange={(v) => s.update({ dailyGoalMinutes: v })}
            format={(v) => (v === 0 ? 'off' : `${v} min`)}
          />
        </Section>

        <Section title="Keyboard shortcuts">
          <ul className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-base">
            <li className="contents">
              <kbd className="font-press text-[10px]">Space</kbd>
              <span>start / pause</span>
            </li>
            <li className="contents">
              <kbd className="font-press text-[10px]">S</kbd>
              <span>skip</span>
            </li>
            <li className="contents">
              <kbd className="font-press text-[10px]">R</kbd>
              <span>reset</span>
            </li>
          </ul>
        </Section>
      </div>
    </PixelModal>
  );
}
