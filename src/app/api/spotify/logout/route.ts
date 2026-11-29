import { NextResponse } from 'next/server';
import { clearAll } from '@/lib/spotify/server';

export function POST() {
  const res = NextResponse.json({ ok: true });
  clearAll(res);
  return res;
}
