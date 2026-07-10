'use client'

import { useParams } from 'next/navigation'

type FooterContact = {
  phone: string
  email: string
  address: string
}

type FooterProps = {
  tenantName: string
  primaryColor: string
  contact?: FooterContact
  socialLinks?: Record<string, string>
}

export default function Footer({ tenantName, primaryColor, contact, socialLinks }: FooterProps) {
  const params = useParams()
  const tenant = (params?.tenant as string) || 'tinitin-town'

  const phone = contact?.phone || '+6012-345 6789'
  const email = contact?.email || `info@${tenantName.toLowerCase().replace(/\s+/g, '')}.com`
  const address = contact?.address || 'Kuala Lumpur, Malaysia'

  const socialItems = socialLinks
    ? Object.entries(socialLinks).filter(([, url]) => url)
    : []

  return (
    <footer style={{
      background: '#222',
      color: '#999',
      padding: '40px 20px 30px',
      marginTop: '60px',
    }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '30px',
          marginBottom: '30px',
        }}>
          <div>
            <h4 style={{ color: 'white', fontSize: '16px', fontWeight: 700, marginBottom: '12px' }}>{tenantName}</h4>
            <p style={{ fontSize: '13px', lineHeight: 1.6 }}>The ultimate indoor playground experience for kids and families.</p>
          </div>
          <div>
            <h4 style={{ color: 'white', fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Quick Links</h4>
            <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <a href={`/${tenant}/tickets`} style={{ color: '#999', textDecoration: 'none' }}>Tickets</a>
              <a href={`/${tenant}/party`} style={{ color: '#999', textDecoration: 'none' }}>Birthday Parties</a>
              <a href={`/${tenant}/school-trip`} style={{ color: '#999', textDecoration: 'none' }}>School Trips</a>
              <a href={`/${tenant}/classes`} style={{ color: '#999', textDecoration: 'none' }}>Classes</a>
            </div>
          </div>
          <div>
            <h4 style={{ color: 'white', fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Contact</h4>
            <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {phone && <span>📞 {phone}</span>}
              {email && <span>✉️ {email}</span>}
              {address && <span>📍 {address}</span>}
            </div>
            {socialItems.length > 0 && (
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                {socialItems.map(([platform, url]) => (
                  <a key={platform} href={url} target="_blank" rel="noopener noreferrer"
                    style={{ color: '#999', textDecoration: 'none', fontSize: '12px' }}>
                    {platform === 'facebook' ? '📘' : platform === 'instagram' ? '📸' : platform === 'tiktok' ? '🎵' : '🔗'} {platform}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
        <div style={{
          borderTop: '1px solid #333',
          paddingTop: '20px',
          textAlign: 'center',
          fontSize: '12px',
        }}>
          <p>© {new Date().getFullYear()} {tenantName}. All rights reserved.</p>
          <p style={{ marginTop: '4px' }}>Powered by TiniTin Platform</p>
        </div>
      </div>
    </footer>
  )
}
