import type { ZodType } from 'zod';

/** Read + validate a JSON body; null for anything malformed. */
export async function parseBody<T>(request: Request, schema: ZodType<T>): Promise<T | null> {
  try {
    const parsed = schema.safeParse(await request.json());
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
