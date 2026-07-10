import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { compare } from 'bcryptjs'

// Admin credentials from env vars
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'alfredli@hmadigital.asia'
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || ''
const ADMIN_NAME = process.env.ADMIN_NAME || 'Super Admin'

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const email = credentials.email as string
        const password = credentials.password as string

        // Check against configured admin credentials
        if (email !== ADMIN_EMAIL) return null

        const isValid = ADMIN_PASSWORD_HASH
          ? await compare(password, ADMIN_PASSWORD_HASH)
          : password === '123456' // dev-only fallback

        if (!isValid) return null

        return {
          id: '1',
          email: ADMIN_EMAIL,
          name: ADMIN_NAME,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.email = user.email
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
      }
      return session
    },
  },
  pages: {
    signIn: '/admin/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24 hours
  },
  trustHost: true,
})
