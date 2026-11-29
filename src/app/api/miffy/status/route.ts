import { connection } from 'next/server';
import { geminiConfig } from '@/lib/gemini/server';

/** Tells the browser whether Ask Miffy is set up (a GEMINI_API_KEY exists). Never reveals the key. */
export async function GET() {
  await connection(); // read the env at request time, not at build time
  return Response.json({ enabled: geminiConfig() !== null }, { headers: { 'Cache-Control': 'no-store' } });
}
