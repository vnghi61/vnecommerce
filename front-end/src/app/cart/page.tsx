'use client'
import { useEffect, useState } from 'react'
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { cartApi } from '@/lib/api'

interface CartItem {
  id: number
  name: string
  price: number
  originalPrice?: number
  image: string
  quantity: number
  category: string
}

export default function CartPage() {
  const [loading, setLoading] = useState(true)
  const [cartItems, setCartItems] = useState<any[]>([])
  const [selectedItems, setSelectedItems] = useState<number[]>([])

  const getCart = async () => {
    try {
      setLoading(true)
      const result = await cartApi.getCart()

      if (result?.data && Array.isArray(result.data)) {
        setCartItems(result.data)
      }
    } catch (error) {
      console.error('Error fetching cart:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getCart()
  }, [])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
  }

  const updateQuantity = async (itemId: number, type: 'increase' | 'decrease') => {
    // Tìm cart chứa item này
    const targetCart = cartItems.find((cart: any) => 
      cart.cart_items?.some((item: any) => item.id === itemId)
    )
    
    if (!targetCart) return
    
    const targetItem = targetCart.cart_items.find((item: any) => item.id === itemId)
    if (!targetItem) return
    
    const newQuantity = type === 'increase' 
      ? targetItem.quantity + 1 
      : Math.max(1, targetItem.quantity - 1)
    
    try {
      // Gọi API update (cần implement backend endpoint)
      await cartApi.updateItemCart(targetCart.id, itemId, newQuantity)
      
      // Cập nhật state local
      setCartItems(prev => prev.map((cart: any) => ({
        ...cart,
        cart_items: cart.cart_items?.map((item: any) => 
          item.id === itemId ? { ...item, quantity: newQuantity } : item
        )
      })))
    } catch (error) {
      console.error('Error updating quantity:', error)
    }
  }

  const removeItem = async (itemId: number) => {
    const targetCart = cartItems.find((cart: any) => 
      cart.cart_items?.some((item: any) => item.id === itemId)
    )
    
    if (!targetCart) return
    
    try {
      // Gọi API remove (cần implement backend endpoint)
      await cartApi.removeCartItem(itemId)
      
      // Cập nhật state local
      setCartItems(prev => prev.map((cart: any) => ({
        ...cart,
        cart_items: cart.cart_items?.filter((item: any) => item.id !== itemId)
      })).filter((cart: any) => cart.cart_items && cart.cart_items.length > 0))
    } catch (error) {
      console.error('Error removing item:', error)
    }
  }

  const getTotalPrice = () => {
    if (!Array.isArray(cartItems) || cartItems.length === 0) return 0
    return cartItems.reduce((total, cart: any) => {
      if (!Array.isArray(cart.cart_items)) return total
      return total + cart.cart_items.reduce((cartTotal: number, item: any) => {
        if (selectedItems.includes(item.id)) {
          return cartTotal + (item.product?.sales_price || 0) * item.quantity
        }
        return cartTotal
      }, 0)
    }, 0)
  }

  const getTotalItems = () => {
    if (!Array.isArray(cartItems) || cartItems.length === 0) return 0
    return cartItems.reduce((total, cart: any) => {
      if (!Array.isArray(cart.cart_items)) return total
      return total + cart.cart_items.reduce((cartTotal: number, item: any) => {
        if (selectedItems.includes(item.id)) {
          return cartTotal + item.quantity
        }
        return cartTotal
      }, 0)
    }, 0)
  }

  const handleSelectItem = (itemId: number) => {
    setSelectedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    )
  }

  const handleSelectAll = () => {
    const allItemIds = cartItems.flatMap((cart: any) => cart.cart_items?.map((item: any) => item.id) || [])
    setSelectedItems(prev => 
      prev.length === allItemIds.length ? [] : allItemIds
    )
  }

  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-16">
            <ShoppingBag className="w-24 h-24 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Giỏ hàng trống</h2>
            <p className="text-gray-600 mb-8">Bạn chưa có sản phẩm nào trong giỏ hàng</p>
            <Link
              href="/products"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Giỏ hàng</h1>
          <p className="text-gray-600">Bạn có {getTotalItems()} sản phẩm trong giỏ hàng</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">Sản phẩm đã chọn</h2>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={selectedItems.length === cartItems.flatMap(cart => cart.cart_items || []).length && selectedItems.length > 0}
                      onChange={handleSelectAll}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-600">Chọn tất cả</span>
                  </label>
                </div>
                
                <div className={`space-y-4 ${
                  cartItems.flatMap(cart => cart.cart_items || []).length > 5 
                    ? 'max-h-[600px] overflow-y-auto pr-2' 
                    : ''
                }`}>
                  {cartItems.flatMap((cart: any) => cart.cart_items || []).map((item: any) => (
                    <div key={item.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                      {/* Checkbox */}
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item.id)}
                        onChange={() => handleSelectItem(item.id)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                      {/* Product Image */}
                      <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-gray-500 text-xs">Ảnh</span>
                      </div>

                      {/* Product Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-900 truncate">{item.product?.name}</h3>
                        <p className="text-sm text-gray-500">{item.product?.category?.name}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="font-bold text-red-600">{formatPrice(item.product?.sales_price || 0)}</span>
                        </div>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => updateQuantity(item.id, 'decrease')}
                          className="p-1 border border-gray-300 rounded hover:bg-gray-50"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="px-3 py-1 border border-gray-300 rounded min-w-[50px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, 'increase')}
                          className="p-1 border border-gray-300 rounded hover:bg-gray-50"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Total Price */}
                      <div className="text-right">
                        <p className="font-bold text-gray-900">
                          {formatPrice((item.product?.sales_price || 0) * item.quantity)}
                        </p>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Continue Shopping */}
            <div className="mt-6">
              <Link
                href="/products"
                className="inline-flex items-center text-blue-600 hover:text-blue-800"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Tiếp tục mua sắm
              </Link>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Tóm tắt đơn hàng</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Tạm tính ({getTotalItems()} sản phẩm)</span>
                  <span className="font-medium">{formatPrice(getTotalPrice())}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Phí vận chuyển</span>
                  <span className="font-medium">Miễn phí</span>
                </div>
                <div className="border-t border-gray-200 pt-3">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-gray-900">Tổng cộng</span>
                    <span className="text-lg font-bold text-red-600">{formatPrice(getTotalPrice())}</span>
                  </div>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={() => {
                  if (selectedItems.length > 0) {
                    const selectedProducts = cartItems.flatMap((cart: any) => 
                      cart.cart_items?.filter((item: any) => selectedItems.includes(item.id)) || []
                    ).map((item: any) => ({
                      id: item.id,
                      name: item.product?.name || '',
                      price: item.product?.sales_price || 0,
                      quantity: item.quantity,
                      image: item.product?.image
                    }))
                    localStorage.setItem('checkoutItems', JSON.stringify(selectedProducts))
                    window.location.href = '/checkout'
                  }
                }}
                className={`w-full py-3 px-4 rounded-md font-medium mb-4 ${
                  selectedItems.length > 0 
                    ? 'bg-blue-600 text-white hover:bg-blue-700' 
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                Tiến hành thanh toán ({selectedItems.length} sản phẩm)
              </button>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}