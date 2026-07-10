import { NextResponse } from 'next/server'

/**
 * Minimal proxy — admin API auth is handled per-route via verifyAdmin().
 */
export default function proxy() {
  return NextResponse.next()
}

export const config = {
  matcher: [],
}
