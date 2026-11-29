'use client';

import { useState } from 'react';
import { ANIMATIONS, FLOWER_STAGES, type MascotState } from '@/features/mascot/sprites';
import { Mascot, SpeechBubble } from '@/features/mascot/components/mascot';
import { useSurpriseStore } from '@/features/mascot/surprise-store';
import type { SurpriseKind } from '@/features/mascot/surprise';
import { SpriteCanvas } from '@/features/mascot/components/sprite-canvas';
import { CompanionPicker } from '@/features/mascot/components/companion-picker';
import { useCompanion } from '@/features/mascot/use-companion';
import { PixelButton } from '@/components/ui/pixel-button';
import { PixelCard } from '@/components/ui/pixel-card';
import { PixelIcon, type IconName } from '@/components/ui/pixel-icon';
import { PixelModal } from '@/components/ui/pixel-modal';
import { PixelProgress } from '@/components/ui/pixel-progress';
import { PixelSlider } from '@/components/ui/pixel-slider';
import { PixelToggle } from '@/components/ui/pixel-toggle';
import { ThemePicker } from '@/features/settings/components/theme-picker';

const ICONS: IconName[] = [
  'play',
  'pause',
  'reset',
  'skip',
  'gear',
  'heart',
  'heartOutline',
  'star',
  'starOutline',
  'trash',
  'pencil',
  'grip',
  'plus',
  'check',
  'close',
  'bell',
  'sound',
  'palette',
  'sparkle',
];
const STATES = Object.keys(ANIMATIONS) as MascotState[];

/** /dev/components: every pixel component + every frame of the picked companion, for art review. */
export function StyleGuide() {
  const companion = useCompanion();
  const anims = companion.animations;
  const [modal, setModal] = useState(false);
  const [toggle, setToggle] = useState(true);
  const [slider, setSlider] = useState(40);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-pixel text-2xl">♡ study burrow style guide</h1>
        <ThemePicker />
      </header>

      <PixelCard title="companion.surprises" icon="★" labelId="surprises">
        <div className="flex flex-wrap gap-3">
          {(['peekaboo', 'boop', 'stretch', 'water'] as SurpriseKind[]).map((k) => (
            <PixelButton key={k} size="sm" onClick={() => useSurpriseStore.getState().show(k)}>
              Show {k}
            </PixelButton>
          ))}
        </div>
      </PixelCard>

      <PixelCard title={`${companion.name.toLowerCase()}.sprites`} icon="✿" labelId="sprites">
        <div className="flex flex-col gap-8">
          <CompanionPicker />
          <div className="flex flex-wrap gap-8">
            {STATES.map((s) => (
              <figure key={s} className="flex flex-col items-center gap-2">
                <div className="pixel-inset bg-paper-2 p-2">
                  <Mascot state={s} scale={4} />
                </div>
                <figcaption className="text-sm">{s}</figcaption>
              </figure>
            ))}
          </div>
          {STATES.map((s) => (
            <div key={s} className="flex flex-col gap-2">
              <h3 className="text-sm font-bold text-text-soft">
                {s.toUpperCase()}: {anims[s].frames.length} FRAMES @ {anims[s].fps} FPS
              </h3>
              <div className="flex flex-wrap gap-3">
                {anims[s].frames.map((f, i) => (
                  <div key={i} className="pixel-inset bg-paper-2 p-1">
                    <SpriteCanvas frame={f} legend={companion.palette} scale={3} label={`${s} frame ${i + 1}`} />
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-bold text-text-soft">TREAT ({companion.treat.toUpperCase()})</h3>
            <div className="pixel-inset w-fit bg-paper-2 p-1">
              <SpriteCanvas
                frame={companion.treatSprite}
                legend={companion.palette}
                scale={4}
                label={companion.treat}
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-bold text-text-soft">FLOWER (GROWS WITH TODAY&apos;S SESSIONS)</h3>
            <div className="flex flex-wrap items-end gap-4">
              {FLOWER_STAGES.map((f, i) => (
                <div key={i} className="pixel-inset bg-paper-2 p-1">
                  <SpriteCanvas frame={f} scale={4} label={`flower stage ${i}`} />
                </div>
              ))}
            </div>
          </div>
          <SpeechBubble text="One tiny step at a time." />
        </div>
      </PixelCard>

      <div className="grid gap-8 md:grid-cols-2">
        <PixelCard title="buttons" labelId="buttons">
          <div className="flex flex-wrap items-center gap-4">
            <PixelButton variant="primary" icon="play">
              Primary
            </PixelButton>
            <PixelButton icon="reset">Secondary</PixelButton>
            <PixelButton variant="ghost">Ghost</PixelButton>
            <PixelButton size="sm" icon="plus">
              Small
            </PixelButton>
            <PixelButton size="lg" variant="primary">
              Large
            </PixelButton>
            <PixelButton disabled>Disabled</PixelButton>
          </div>
        </PixelCard>
        <PixelCard title="inputs" labelId="inputs">
          <div className="flex flex-col gap-4">
            <PixelToggle
              id="sg-toggle"
              label="Pixel toggle"
              description="with a description"
              checked={toggle}
              onChange={setToggle}
            />
            <PixelSlider
              label="Pixel slider"
              min={0}
              max={100}
              value={slider}
              onChange={setSlider}
              format={(v) => `${v}%`}
            />
            <PixelProgress value={slider / 100} label="Progress demo" />
            <PixelProgress value={0.6} label="Focus" color="focus" />
            <PixelProgress value={0.3} label="Break" color="break" />
            <PixelButton onClick={() => setModal(true)}>Open modal</PixelButton>
          </div>
        </PixelCard>
        <PixelCard title="icons" labelId="icons">
          <div className="flex flex-wrap gap-4">
            {ICONS.map((n) => (
              <span key={n} className="flex flex-col items-center gap-1" title={n}>
                <PixelIcon name={n} size={24} />
                <span className="text-xs text-text-soft">{n}</span>
              </span>
            ))}
          </div>
        </PixelCard>
        <PixelCard title="palette" labelId="palette">
          <div className="grid grid-cols-5 gap-3">
            {(
              [
                ['cream', 'bg-cream'],
                ['ink', 'bg-ink'],
                ['blush', 'bg-blush'],
                ['peach', 'bg-peach'],
                ['butter', 'bg-butter'],
                ['sage', 'bg-sage'],
                ['sky', 'bg-sky'],
                ['lavender', 'bg-lavender'],
                ['berry', 'bg-berry'],
              ] as const
            ).map(([c, cls]) => (
              <div key={c} className="flex flex-col items-center gap-1">
                <span className={`block h-10 w-10 shadow-[0_0_0_2px_var(--line)] ${cls}`} />
                <span className="text-xs">{c}</span>
              </div>
            ))}
          </div>
        </PixelCard>
      </div>

      <PixelModal open={modal} onClose={() => setModal(false)} title="pixel modal">
        <p>Native &lt;dialog&gt;: Esc closes it, focus stays trapped inside.</p>
      </PixelModal>
    </div>
  );
}
