'use client'

import { useState } from 'react'
import { AuthProvider, useAuth } from '@/lib/auth-context'

function CMSEditorContent() {
  const { user } = useAuth()
  const [blocks] = useState([
    { key: 'hero_title', title: 'Hero Title', type: 'text' },
    { key: 'hero_subtitle', title: 'Hero Subtitle', type: 'text' },
    { key: 'about_content', title: 'About Section', type: 'html' },
    { key: 'features', title: 'Features', type: 'json' },
    { key: 'footer_text', title: 'Footer Text', type: 'text' },
  ])

  return (
    <div style={{ padding: '30px', maxWidth: '1000px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '5px', color: '#222' }}>✏️ CMS Editor</h1>
      <p style={{ color: '#888', fontSize: '14px', marginBottom: '30px' }}>Manage content blocks for your tenant website.</p>

      <div style={{ background: 'white', borderRadius: '8px', boxShadow: '0 1px 5px rgba(0,0,0,0.05)' }}>
        <div style={{ padding: '15px 20px', borderBottom: '1px solid #eee', fontWeight: 700, fontSize: '14px', color: '#555' }}>
          Content Blocks
        </div>
        {blocks.map((block) => (
          <div key={block.key} style={{
            padding: '15px 20px',
            borderBottom: '1px solid #f0f0f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#333' }}>{block.title}</div>
              <div style={{ fontSize: '12px', color: '#999' }}>Key: {block.key} · Type: {block.type}</div>
            </div>
            <button style={{
              padding: '6px 16px',
              background: '#FF6B00',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}>
              Edit
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function CMSEditorPage() {
  return (
    <AuthProvider>
      <CMSEditorContent />
    </AuthProvider>
  )
}
