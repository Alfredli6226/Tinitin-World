'use client'

type ComingSoonProps = {
  featureName: string
  primaryColor?: string
  icon?: string
  description?: string
}

export default function ComingSoon({
  featureName,
  primaryColor = '#FF6B00',
  icon = '🚧',
  description,
}: ComingSoonProps) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      padding: '40px 20px',
      textAlign: 'center',
    }}>
      <div style={{ fontSize: '80px', marginBottom: '20px', lineHeight: 1 }}>
        {icon}
      </div>
      <h1 style={{
        fontSize: 'clamp(1.5rem, 4vw, 2.2rem)',
        fontWeight: 800,
        color: '#222',
        marginBottom: '12px',
      }}>
        Coming Soon
      </h1>
      <h2 style={{
        fontSize: 'clamp(1rem, 2.5vw, 1.3rem)',
        fontWeight: 600,
        color: primaryColor,
        marginBottom: '16px',
      }}>
        {featureName}
      </h2>
      <p style={{
        fontSize: '14px',
        color: '#888',
        maxWidth: '450px',
        lineHeight: 1.6,
      }}>
        {description || `We're working hard to bring you an amazing ${featureName} experience. Check back soon!`}
      </p>
      <div style={{
        marginTop: '30px',
        width: '120px',
        height: '3px',
        background: `linear-gradient(90deg, ${primaryColor}, transparent)`,
        borderRadius: '2px',
      }} />
    </div>
  )
}
