import { NextResponse } from 'next/server'

/**
 * Minimal middleware — admin API auth is handled per-route via verifyAdmin().
 */
export function middleware() {
  return NextResponse.next()
}

export const config = {
  matcher: [],
}
