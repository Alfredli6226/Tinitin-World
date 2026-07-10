'use client'

import { useEffect, useState, useCallback } from 'react'
import { AuthProvider, useAuth } from '@/lib/auth-context'

type ContentBlock = {
  id: string
  tenant_id: string
  block_key: string
  title: string
  content: string
  content_type: string
  image_url: string | null
  sort_order: number
  created_at: string
}

const DEFAULT_FORM = {
  block_key: '',
  title: '',
  content: '',
  content_type: 'html',
  image_url: '',
}

const TENANT_SLUG = 'tinitin-town'

function CMSEditorContent() {
  const { user, loading } = useAuth()
  const [blocks, setBlocks] = useState<ContentBlock[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [message, setMessage] = useState('')
  const [form, setForm] = useState(DEFAULT_FORM)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [previewId, setPreviewId] = useState<string | null>(null)

  const loadBlocks = useCallback(async () => {
    setLoadingData(true)
    try {
      const res = await fetch(`/api/admin/content?tenant=${TENANT_SLUG}`)
      const data = await res.json()
      if (res.ok) setBlocks(data.blocks || [])
      else setMessage('Failed to load content blocks.')
    } catch { setMessage('Failed to load content blocks.') }
    setLoadingData(false)
  }, [])

  useEffect(() => {
    if (!loading && user) loadBlocks()
  }, [user, loading, loadBlocks])

  const resetForm = () => {
    setForm(DEFAULT_FORM)
    setEditingId(null)
    setShowForm(false)
    setPreviewId(null)
  }

  const openEdit = (block: ContentBlock) => {
    setForm({
      block_key: block.block_key,
      title: block.title || '',
      content: block.content || '',
      content_type: block.content_type || 'html',
      image_url: block.image_url || '',
    })
    setEditingId(block.id)
    setShowForm(true)
    setPreviewId(block.id)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage('')

    const payload: Record<string, any> = {
      block_key: form.block_key,
      title: form.title,
      content: form.content,
      content_type: form.content_type,
      image_url: form.image_url || null,
      tenant_slug: TENANT_SLUG,
    }

    try {
      const method = editingId ? 'PUT' : 'POST'
      if (editingId) payload.id = editingId

      const res = await fetch(`/api/admin/content?tenant=${TENANT_SLUG}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (res.ok) {
        resetForm()
        setMessage('Content block saved successfully!')
        await loadBlocks()
      } else {
        setMessage(data.error || 'Failed to save content block')
      }
    } catch {
      setMessage('Failed to save content block')
    }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this content block? This cannot be undone.')) return
    try {
      const res = await fetch(`/api/admin/content?id=${id}&tenant=${TENANT_SLUG}`, { method: 'DELETE' })
      if (res.ok) {
        setMessage('Content block deleted.')
        await loadBlocks()
      } else {
        const data = await res.json()
        setMessage(data.error || 'Failed to delete content block')
      }
    } catch {
      setMessage('Failed to delete content block')
    }
  }

  return (
    <div style={{ padding: '30px', maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#222' }}>📝 CMS Editor</h1>
          <p style={{ color: '#888', fontSize: '14px', marginTop: '5px' }}>Manage content blocks for your tenant website</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true) }}
          style={{
            padding: '10px 20px', background: '#FF6B00', color: 'white',
            border: 'none', borderRadius: '6px', fontWeight: 700, cursor: 'pointer',
          }}
        >
          + Add Block
        </button>
      </div>

      {message && (
        <div style={{
          padding: '12px 16px', borderRadius: '8px', marginBottom: '20px',
          background: message.toLowerCase().includes('fail') || message.toLowerCase().includes('error') ? '#fff0f0' : '#e8f5e9',
          color: message.toLowerCase().includes('fail') || message.toLowerCase().includes('error') ? '#d32f2f' : '#2e7d32',
          fontSize: '13px',
          border: `1px solid ${message.toLowerCase().includes('fail') || message.toLowerCase().includes('error') ? '#ffcdd2' : '#c8e6c9'}`,
        }}>
          {message}
        </div>
      )}

      {showForm && (
        <div style={{
          background: 'white', borderRadius: '8px', padding: '25px', marginBottom: '25px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
        }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '20px', color: '#333' }}>
            {editingId ? 'Edit Content Block' : 'Add Content Block'}
          </h3>
          <form onSubmit={handleSave}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
              <FormField label="Block Key" required>
                <input type="text" value={form.block_key} onChange={e => setForm({ ...form, block_key: e.target.value })}
                  style={inputStyle} placeholder="e.g. hero_title" disabled={!!editingId} />
              </FormField>
              <FormField label="Content Type">
                <select value={form.content_type} onChange={e => setForm({ ...form, content_type: e.target.value })}
                  style={inputStyle}>
                  <option value="html">HTML</option>
                  <option value="text">Text</option>
                  <option value="markdown">Markdown</option>
                </select>
              </FormField>
              <FormField label="Title">
                <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                  style={inputStyle} placeholder="Human-readable title" />
              </FormField>
              <FormField label="Image URL">
                <input type="url" value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })}
                  style={inputStyle} placeholder="https://..." />
              </FormField>
              <FormField label="Content" span={2}>
                <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })}
                  style={{ ...inputStyle, minHeight: '150px', resize: 'vertical', fontFamily: 'monospace', fontSize: '12px' }}
                  placeholder="HTML content..." />
              </FormField>
            </div>
            {previewId && form.content && (
              <div style={{
                marginBottom: '15px', padding: '15px', background: '#fafafa',
                borderRadius: '6px', border: '1px solid #eee',
              }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#888', marginBottom: '8px' }}>Preview</div>
                <div dangerouslySetInnerHTML={{ __html: form.content }} style={{ fontSize: '14px' }} />
              </div>
            )}
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button type="button" onClick={resetForm}
                style={{ padding: '10px 20px', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                Cancel
              </button>
              <button type="submit" disabled={saving || !form.block_key} style={{
                padding: '10px 20px', background: saving ? '#ccc' : '#FF6B00', color: 'white',
                border: 'none', borderRadius: '6px', fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer', fontSize: '13px',
              }}>
                {saving ? 'Saving...' : editingId ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      )}

      {loadingData ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>Loading content blocks...</div>
      ) : blocks.length === 0 ? (
        <div style={{
          background: 'white', borderRadius: '8px', padding: '40px', textAlign: 'center', boxShadow: '0 1px 5px rgba(0,0,0,0.05)',
        }}>
          <div style={{ fontSize: '40px', marginBottom: '15px' }}>📝</div>
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#555', marginBottom: '5px' }}>No content blocks yet</h3>
          <p style={{ fontSize: '13px', color: '#999' }}>Click "Add Block" to create one.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '12px' }}>
          {blocks.map((block) => (
            <div key={block.id} style={{
              background: 'white', borderRadius: '8px', padding: '15px 20px',
              boxShadow: '0 1px 5px rgba(0,0,0,0.05)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: '#333' }}>{block.title || block.block_key}</span>
                  <span style={{
                    padding: '1px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 600,
                    background: '#f0f0f0', color: '#888', textTransform: 'uppercase',
                  }}>
                    {block.content_type}
                  </span>
                </div>
                <div style={{ fontSize: '11px', color: '#aaa' }}>
                  Key: <code style={{ background: '#f5f5f5', padding: '1px 4px', borderRadius: '3px' }}>{block.block_key}</code>
                  {block.image_url && ' · Has image'}
                </div>
              </div>
              <div>
                <button onClick={() => openEdit(block)}
                  style={{ padding: '5px 12px', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', marginRight: '6px' }}>
                  Edit
                </button>
                <button onClick={() => handleDelete(block.id)}
                  style={{ padding: '5px 12px', background: '#fff0f0', border: '1px solid #ffcdd2', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', color: '#d32f2f' }}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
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

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: '6px',
  fontSize: '13px', outline: 'none', boxSizing: 'border-box',
}

function FormField({ label, children, required, span }: { label: string; children: React.ReactNode; required?: boolean; span?: number }) {
  return (
    <div style={span ? { gridColumn: `span ${span}` } : undefined}>
      <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', marginBottom: '6px', display: 'block' }}>
        {label}{required && <span style={{ color: '#d32f2f' }}> *</span>}
      </label>
      {children}
    </div>
  )
}
