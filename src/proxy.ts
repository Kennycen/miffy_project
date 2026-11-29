import { NextResponse, type NextRequest } from 'next/server';

/** The /dev style guide is for art + component review only: a real 404 in production. */
export function proxy(request: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    return new NextResponse('Not found', { status: 404 });
  }
  return NextResponse.next({ request });
}

export const config = { matcher: '/dev/:path*' };
