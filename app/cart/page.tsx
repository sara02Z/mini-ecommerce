"use client"
import React, { useState } from 'react'
import { useCart } from '../store/cart'
import { placeOrder } from '../lib/api'
import { useToast } from '../components/Toaster'

export default function CartPage() {
  const lines = useCart((s) => s.lines)
  const updateQty = useCart((s) => s.updateQty)
  const remove = useCart((s) => s.remove)
  const clear = useCart((s) => s.clear)
  const total = useCart((s) => s.total())
  const [loading, setLoading] = useState(false)
  const toast = useToast()

  if (lines.length === 0) {
    return (
      <div className="card p-6 max-w-md mx-auto mt-8 text-center">
        <h2 className="text-xl font-semibold mb-4">Your cart is empty</h2>
        <a href="/" className="text-blue-600 hover:underline font-medium">Start shopping</a>
      </div>
    )
  }

  const onPlace = async () => {
    setLoading(true)
    try {
      await placeOrder({ orderLines: lines.map((l) => ({ productId: l.product.id, quantity: l.quantity })) })
      clear()
      toast.success('Order placed')
    } catch (e: any) {
      toast.error(e.message || 'Order failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto mt-8 px-4">
      <h1 className="text-3xl font-bold mb-6 text-center">Your Cart</h1>

      <div className="space-y-4">
        {lines.map((l) => (
          <div key={l.product.id} className="card flex flex-col sm:flex-row justify-between items-center p-4 sm:p-6 gap-4">
            <div className="flex-1">
              <div className="font-semibold text-lg">{l.product.name}</div>
              <div className="text-gray-600 mt-1">${l.product.price.toFixed(2)}</div>
            </div>
            <div className="flex items-center gap-2 mt-2 sm:mt-0">
              <input
                type="number"
                value={l.quantity}
                min={1}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateQty(l.product.id, Number(e.target.value) || 1)}
                className="border rounded-md p-1 w-20 text-center"
              />
              <button
                onClick={() => remove(l.product.id)}
                className="text-red-600 hover:text-red-800 font-medium"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 card p-4 sm:p-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="text-xl font-semibold">Total: ${total.toFixed(2)}</div>
        <button
          className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
          onClick={onPlace}
          disabled={loading}
          aria-busy={loading}
          data-testid="place-order"
        >
          {loading ? 'Placing...' : 'Place order'}
        </button>
      </div>
    </div>
  )
}
