import 'server-only';
import { ApiError, GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';

export const DEFAULT_MODEL = 'gemini-flash-lite-latest';

/** Reads the Gemini key from the server environment. The key never reaches the browser. */
export function geminiConfig(): { apiKey: string; model: string } | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return { apiKey, model: process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL };
}

let client: { key: string; ai: GoogleGenAI } | null = null;
export function geminiClient(apiKey: string): GoogleGenAI {
  if (client?.key !== apiKey) client = { key: apiKey, ai: new GoogleGenAI({ apiKey }) };
  return client.ai;
}

export type MochiError = 'not_configured' | 'rate_limited' | 'bad_request' | 'upstream';
const STATUS: Record<MochiError, number> = { not_configured: 503, rate_limited: 429, bad_request: 400, upstream: 502 };

export function errorResponse(error: MochiError) {
  return NextResponse.json({ error }, { status: STATUS[error], headers: { 'Cache-Control': 'no-store' } });
}

/** Map an SDK error to ours. A Gemini 429 means the free quota is used up for now; we never retry it. */
export function classifyError(err: unknown): MochiError {
  if (err instanceof ApiError && err.status === 429) return 'rate_limited';
  if (typeof err === 'object' && err && (err as { status?: number }).status === 429) return 'rate_limited';
  return 'upstream';
}

/** Best guess at the visitor's IP for per-visitor limits (Vercel sets x-forwarded-for). */
export function visitorKey(headers: Headers): string {
  return headers.get('x-forwarded-for')?.split(',')[0]?.trim() || headers.get('x-real-ip') || 'local';
}
