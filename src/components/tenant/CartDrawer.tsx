'use client'

import { useState } from 'react'
import { useCart } from '@/lib/cart-context'

type CartDrawerProps = {
  open: boolean
  onClose: () => void
  onCheckout?: () => void
  primaryColor?: string
}

const itemTypeLabels: Record<string, string> = {
  food: '🍔',
  beverage: '🥤',
  snack: '🍿',
  combo: '📦',
  merch: '🛍️',
}

export default function CartDrawer({ open, onClose, onCheckout, primaryColor = '#FF6B00' }: CartDrawerProps) {
  const { items, count, total, updateQuantity, removeItem, clearCart } = useCart()
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null)

  if (!open) return null

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          zIndex: 100, transition: 'opacity 0.2s',
        }}
      />

      {/* Drawer */}
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0, width: 'min(400px, 85vw)',
        background: 'white', zIndex: 101,
        display: 'flex', flexDirection: 'column',
        boxShadow: '-4px 0 20px rgba(0,0,0,0.12)',
        animation: 'slideInRight 0.2s ease-out',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '16px 20px', borderBottom: '1px solid #f0f0f0',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '20px' }}>🛒</span>
            <span style={{ fontWeight: 700, fontSize: '16px', color: '#222' }}>
              Cart ({count})
            </span>
          </div>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer',
            color: '#888', padding: '4px', lineHeight: 1,
          }}>
            ✕
          </button>
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '10px 0' }}>
          {items.length === 0 ? (
            <div style={{
              padding: '60px 20px', textAlign: 'center', color: '#bbb',
            }}>
              <div style={{ fontSize: '48px', marginBottom: '15px' }}>🛒</div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#888' }}>Your cart is empty</div>
              <div style={{ fontSize: '12px', color: '#aaa', marginTop: '5px' }}>
                Add some food, drinks or merch!
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {items.map((item) => (
                <div key={item.id} style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '12px 20px', borderBottom: '1px solid #f5f5f5',
                }}>
                  {/* Icon/Image */}
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '8px',
                    background: '#f5f5f5', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: '22px', flexShrink: 0,
                  }}>
                    {itemTypeLabels[item.itemType] || '📦'}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#222', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: '13px', color: primaryColor, fontWeight: 700 }}>
                      RM {(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>

                  {/* Quantity controls */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <button
                      onClick={() => {
                        if (item.quantity <= 1) {
                          setConfirmRemove(item.id)
                        } else {
                          updateQuantity(item.id, item.quantity - 1)
                        }
                      }}
                      style={{
                        width: '28px', height: '28px', borderRadius: '50%',
                        border: '1px solid #ddd', background: 'white',
                        cursor: 'pointer', fontSize: '14px', fontWeight: 700,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#555',
                      }}
                    >
                      −
                    </button>
                    <span style={{
                      minWidth: '20px', textAlign: 'center', fontSize: '14px', fontWeight: 700, color: '#222',
                    }}>
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      style={{
                        width: '28px', height: '28px', borderRadius: '50%',
                        border: '1px solid #ddd', background: 'white',
                        cursor: 'pointer', fontSize: '14px', fontWeight: 700,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#555',
                      }}
                    >
                      +
                    </button>
                  </div>

                  {/* Remove */}
                  <button
                    onClick={() => setConfirmRemove(item.id)}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      fontSize: '16px', color: '#ccc', padding: '4px',
                    }}
                    title="Remove"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div style={{
            borderTop: '1px solid #f0f0f0', padding: '16px 20px',
            background: '#fafafa',
          }}>
            {/* Clear all */}
            <div style={{ textAlign: 'right', marginBottom: '8px' }}>
              <button onClick={clearCart} style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: '12px', color: '#d32f2f', fontWeight: 600,
                textDecoration: 'underline',
              }}>
                Clear all
              </button>
            </div>

            {/* Total */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              marginBottom: '12px',
            }}>
              <span style={{ fontSize: '14px', color: '#666' }}>Total</span>
              <span style={{ fontSize: '22px', fontWeight: 800, color: primaryColor }}>
                RM {total.toFixed(2)}
              </span>
            </div>

            {/* Checkout button */}
            <button
              onClick={onCheckout}
              style={{
                width: '100%', padding: '14px', background: primaryColor,
                color: 'white', border: 'none', borderRadius: '8px',
                fontWeight: 700, fontSize: '15px', cursor: 'pointer',
              }}
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>

      {/* Confirm remove modal */}
      {confirmRemove && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 200,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(0,0,0,0.3)',
        }}>
          <div style={{
            background: 'white', borderRadius: '12px', padding: '24px', maxWidth: '300px', width: '90%',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '14px', color: '#222', marginBottom: '20px' }}>
              Remove this item from cart?
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button onClick={() => setConfirmRemove(null)} style={{
                padding: '8px 20px', background: '#f5f5f5', border: '1px solid #ddd',
                borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 600,
              }}>
                Cancel
              </button>
              <button onClick={() => {
                removeItem(confirmRemove)
                setConfirmRemove(null)
              }} style={{
                padding: '8px 20px', background: '#d32f2f', color: 'white',
                border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 600,
              }}>
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </>
  )
}
