import Link from 'next/link'

export default function HomePage() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #FF6B00 0%, #cc5500 100%)',
      color: 'white',
      textAlign: 'center',
      padding: '40px 20px',
    }}>
      <h1 style={{ fontSize: '3rem', fontWeight: 900, marginBottom: '10px' }}>
        🎪 TiniTin Platform
      </h1>
      <p style={{ fontSize: '1.2rem', opacity: 0.9, marginBottom: '30px', maxWidth: '500px' }}>
        White-label platform for indoor playground management
      </p>
      <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link
          href="/tinitin-town"
          style={{
            padding: '14px 32px',
            background: 'white',
            color: '#FF6B00',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: 700,
            fontSize: '16px',
          }}
        >
          Visit TiniTin Town →
        </Link>
        <Link
          href="/admin/login"
          style={{
            padding: '14px 32px',
            background: 'rgba(255,255,255,0.15)',
            color: 'white',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '16px',
            border: '1px solid rgba(255,255,255,0.3)',
          }}
        >
          Admin Login
        </Link>
      </div>
    </div>
  )
}
