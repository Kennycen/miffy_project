'use client';

import { useEffect, useState } from 'react';
import { ChatPanel } from '@/features/ask/components/chat-panel';
import { readStudyContext } from '@/features/ask/read-context';
import { Mascot } from '@/features/mascot/components/mascot';
import type { MascotState } from '@/features/mascot/sprites';
import { useMascotStore } from '@/features/mascot/store';

const THINK_MS = 60_000;
const HAPPY_MS = 1500;

/**
 * Ask Miffy window: the chat (features/ask) plus a little Miffy who reads while she thinks
 * and hops when the answer lands. Her room's speech bubble follows along.
 */
export function AskMiffy() {
  const [avatar, setAvatar] = useState<MascotState>('idle');

  useEffect(() => {
    if (avatar !== 'happy') return;
    const id = window.setTimeout(() => setAvatar('idle'), HAPPY_MS);
    return () => window.clearTimeout(id);
  }, [avatar]);

  const onThinkingChange = (thinking: boolean, ok = true) => {
    const now = Date.now();
    const mascot = useMascotStore.getState();
    if (thinking) {
      setAvatar('focus');
      mascot.say('Let me think…', now, THINK_MS);
    } else if (!ok) {
      setAvatar('idle');
      mascot.say('Hmm, let’s try that again in a bit ♡', now, 4000);
    } else {
      setAvatar('happy');
      useMascotStore.setState({ happyUntil: now + HAPPY_MS });
      mascot.say('There you go ♡', now, 4000);
    }
  };

  return (
    <ChatPanel
      getContext={() => readStudyContext(Date.now())}
      avatar={<Mascot state={avatar} scale={2} />}
      onThinkingChange={onThinkingChange}
    />
  );
}

export const askTitle = (name: string) => `ask.${name.toLowerCase()}`;
