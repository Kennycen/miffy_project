'use client';

import { useState } from 'react';
import { PixelButton } from '@/components/ui/pixel-button';
import { PixelModal } from '@/components/ui/pixel-modal';
import { Mascot, SpeechBubble } from '@/features/mascot/components/mascot';
import type { MascotState } from '@/features/mascot/sprites';
import { useOnboardingStore } from '../store';
import { useCompanion } from '@/features/mascot/use-companion';

const steps = (name: string): { state: MascotState; text: string }[] => [
  { state: 'wave', text: `Hi, I’m ${name}! I’ll keep you company while you study.` },
  { state: 'focus', text: 'Add a task, press Start, and focus until the chime. Then we take a little break.' },
  { state: 'celebrate', text: 'Every finished session earns a star for our room. Rest days are okay too ♡' },
];

/** Three tiny steps from the companion on the first visit. */
export function Onboarding() {
  const STEPS = steps(useCompanion().name);
  const { done, finish } = useOnboardingStore();
  const [step, setStep] = useState(0);
  const last = step === STEPS.length - 1;
  return (
    <PixelModal open={!done} onClose={finish} title={`welcome (${step + 1}/${STEPS.length})`}>
      <div className="flex flex-col items-center gap-6 py-2">
        <SpeechBubble text={STEPS[step].text} />
        <div className="pixel-inset bg-paper-2 px-6 pt-4">
          <Mascot state={STEPS[step].state} scale={4} />
        </div>
        <div className="flex gap-3">
          <PixelButton variant="ghost" size="sm" onClick={finish}>
            Skip
          </PixelButton>
          <PixelButton variant="primary" onClick={() => (last ? finish() : setStep(step + 1))} autoFocus>
            {last ? 'Let’s study' : 'Next'}
          </PixelButton>
        </div>
      </div>
    </PixelModal>
  );
}
