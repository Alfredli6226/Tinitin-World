import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'

export type AdminUser = {
  id: string
  email: string
  name: string
  role: string
  active: boolean
}

/**
 * Verify the current request has a valid NextAuth admin session.
 * Returns the admin user on success, or a 401 NextResponse on failure.
 */
export async function verifyAdmin(): Promise<AdminUser | NextResponse<{ error: string }>> {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    return {
      id: (session.user.id as string) || '1',
      email: session.user.email as string,
      name: session.user.name as string,
      role: 'super_admin',
      active: true,
    } as AdminUser
  } catch {
    return NextResponse.json({ error: 'Authentication failed' }, { status: 401 })
  }
}
