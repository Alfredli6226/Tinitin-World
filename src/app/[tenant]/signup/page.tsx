'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useCustomerAuth } from '@/lib/customer-auth-context'

const primaryColor = '#FF6B00'

export default function SignupPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const slug = params.tenant as string
  const { user, signup, loading, error: authError } = useCustomerAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const redirect = searchParams.get('redirect') || `/${slug}`

  useEffect(() => {
    if (user && !loading) {
      router.push(redirect)
    }
  }, [user, loading, router, redirect])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all required fields')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    setError('')
    setSubmitting(true)
    const success = await signup(name, email, phone, password)
    setSubmitting(false)
    if (success) {
      router.push(redirect)
    } else {
      setError(authError || 'Failed to create account')
    }
  }

  if (loading) {
    return (
      <div style={{ maxWidth: '500px', margin: '0 auto', padding: '60px 20px', textAlign: 'center', color: '#888' }}>
        Loading...
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '450px', margin: '0 auto', padding: '60px 20px' }}>
      <div style={{
        background: 'white', borderRadius: '16px', padding: '35px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '25px' }}>
          <div style={{ fontSize: '40px', marginBottom: '10px' }}>🎪</div>
          <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#222' }}>Create Account</h1>
          <p style={{ fontSize: '14px', color: '#888' }}>Join us for fun adventures!</p>
        </div>

        {error && (
          <div style={{
            padding: '10px 14px', borderRadius: '8px', marginBottom: '15px',
            background: '#fff0f0', color: '#d32f2f', fontSize: '13px',
            border: '1px solid #ffcdd2',
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>
              Full Name <span style={{ color: '#d32f2f' }}>*</span>
            </label>
            <input type="text" value={name} onChange={e => setName(e.target.value)}
              style={inputStyle} placeholder="Your name" required />
          </div>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>
              Email Address <span style={{ color: '#d32f2f' }}>*</span>
            </label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              style={inputStyle} placeholder="you@example.com" required />
          </div>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>
              Phone Number
            </label>
            <input type="tel" value={phone} onChange={e => setPhone(e.target.value)}
              style={inputStyle} placeholder="012-345 6789" />
          </div>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>
              Password <span style={{ color: '#d32f2f' }}>*</span>
            </label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              style={inputStyle} placeholder="At least 6 characters" required minLength={6} />
          </div>
          <div style={{ marginBottom: '25px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>
              Confirm Password <span style={{ color: '#d32f2f' }}>*</span>
            </label>
            <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
              style={inputStyle} placeholder="Repeat password" required />
          </div>
          <button type="submit" disabled={submitting} style={{
            width: '100%', padding: '14px',
            background: submitting ? '#ccc' : primaryColor,
            color: 'white', border: 'none', borderRadius: '8px',
            fontWeight: 700, fontSize: '16px',
            cursor: submitting ? 'not-allowed' : 'pointer',
          }}>
            {submitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <p style={{ fontSize: '13px', color: '#888' }}>
            Already have an account?{' '}
            <a href={`/${slug}/login${redirect !== `/${slug}` ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
              style={{ color: primaryColor, fontWeight: 600, textDecoration: 'none' }}>
              Sign In
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '12px 14px', border: '1px solid #ddd',
  borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
}
