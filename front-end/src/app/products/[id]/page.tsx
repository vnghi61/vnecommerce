'use client'
import { useState, useEffect, use } from 'react'
import { Minus, Plus, ShoppingCart, Heart, Share2, Star } from 'lucide-react'
import { cartApi, productApi } from '@/lib/api'
import { getFirstImage } from '@/lib/helpers'
import { toast } from 'sonner'

interface ProductDetail {
  id: number
  name: string
  price: number
  sales_price?: number
  description?: string
  specifications?: { [key: string]: string }
  images?: string[]
  image?: string
  category?: string
  rating?: number
  reviews?: number
  inStock?: boolean
  brand?: { name: string }
  quantity?: number
}

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [product, setProduct] = useState<ProductDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  console.log(selectedImage)
  const [activeTab, setActiveTab] = useState('description')

  const getProductDetail = async () => {
    try {
      setLoading(true)
      const result = await productApi.getProductById(id)
      if (result) {
        setProduct(result?.data)
      }
    } catch (error) {
      console.error('Error fetching product:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getProductDetail()
  }, [id])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
  }

  const handleQuantityChange = (type: 'increase' | 'decrease') => {
    if (type === 'increase') {
      setQuantity(prev => prev + 1)
    } else if (type === 'decrease' && quantity > 1) {
      setQuantity(prev => prev - 1)
    }
  }

  const handleAddItemCart = async () => {
    try {
      await cartApi.addItemCart({product_id:Number(id), quantity:quantity})
      toast.success(`Đã thêm ${quantity} sản phẩm vào giỏ hàng!`, {
        description: product?.name,
        duration: 3000,
      })
    } catch (error) {
      console.error('Error adding to cart:', error)
      toast.error('Có lỗi xảy ra khi thêm vào giỏ hàng')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang tải...</p>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Không tìm thấy sản phẩm</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="mb-8">
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <span>Trang chủ</span>
            <span>/</span>
            <span>Sản phẩm</span>
            <span>/</span>
            <span className="text-gray-900">{product?.name}</span>
          </div>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div>
            <div className="mb-4">
            <div className="h-96 bg-gray-200 flex items-center justify-center overflow-hidden rounded-lg">
              {product?.image && typeof product.image === 'string' ? (
                <img
                  src={selectedImage === 0 
                    ? getFirstImage(product.image)! 
                    : product.image.split(',')[selectedImage]?.trim()
                  }
                  alt={product?.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-gray-500">Không có ảnh</span>
              )}
            </div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {product?.image && typeof product.image === 'string' && product.image.split(',').length > 1 && (
                product.image.split(',').map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square bg-gray-200 rounded-lg flex items-center justify-center border-2 overflow-hidden ${
                      selectedImage === index ? 'border-blue-500' : 'border-transparent'
                    }`}
                  >
                    <img
                      src={img.trim()}
                      alt={`${product?.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Product Info */}
          <div>
            <div className="mb-4">
              <span className="text-sm text-blue-600 font-medium">{product?.brand?.name || 'Thương hiệu'}</span>
              <h1 className="text-3xl font-bold text-gray-900 mt-2">{product.name}</h1>
            </div>

            {/* Rating */}
            <div className="flex items-center mb-4">
              <div className="flex text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-5 h-5 ${i < Math.floor(product.rating || 0) ? 'fill-current' : ''}`} />
                ))}
              </div>
              <span className="ml-2 text-sm text-gray-600">
                {product.rating || 0} ({product.reviews || 0} đánh giá)
              </span>
            </div>

            {/* Price */}
            <div className="mb-6">
              <div className="flex items-center space-x-4">
                <span className="text-3xl font-bold text-red-600">{formatPrice(product?.sales_price)}</span>
              </div>
            </div>

            {/* Stock Status */}
            <div className="mb-6">
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                product?.quantity > 0
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {product?.quantity > 0 ? 'Còn hàng' : 'Hết hàng'}
              </span>
            </div>

            {/* Quantity */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Số lượng</label>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => handleQuantityChange('decrease')}
                  className="p-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 py-2 border border-gray-300 rounded-md min-w-[60px] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => handleQuantityChange('increase')}
                  className="p-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4 mb-6">
              <button  onClick={() => handleAddItemCart()} className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-md hover:bg-blue-700 flex items-center justify-center space-x-2">
                <ShoppingCart className="w-5 h-5" />
                <span>Thêm vào giỏ</span>
              </button>
              <button className="p-3 border border-gray-300 rounded-md hover:bg-gray-50">
                <Heart className="w-5 h-5" />
              </button>
              <button className="p-3 border border-gray-300 rounded-md hover:bg-gray-50">
                <Share2 className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Buy */}
            <button className="w-full bg-red-600 text-white py-3 px-6 rounded-md hover:bg-red-700 font-medium">
              Mua ngay
            </button>
          </div>
        </div>

        {/* Product Details Tabs */}
        <div className="mt-16">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8">
              <button
                onClick={() => setActiveTab('description')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'description'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Mô tả
              </button>
              <button
                onClick={() => setActiveTab('specifications')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'specifications'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Thông số kỹ thuật
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'reviews'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Đánh giá ({product.reviews || 0})
              </button>
            </nav>
          </div>

          <div className="py-8">
            {activeTab === 'description' && (
              <div className="prose max-w-none">
                <p className="text-gray-700 leading-relaxed">{product.description || 'Chưa có mô tả sản phẩm'}</p>
              </div>
            )}

            {activeTab === 'specifications' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {product.specifications ? Object.entries(product.specifications).map(([key, value]) => (
                  <div key={key} className="flex justify-between py-2 border-b border-gray-200">
                    <span className="font-medium text-gray-700">{key}:</span>
                    <span className="text-gray-600">{value}</span>
                  </div>
                )) : (
                  <p className="text-gray-600">Chưa có thông số kỹ thuật</p>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="text-center py-8">
                <p className="text-gray-500">Chức năng đánh giá đang được phát triển</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}