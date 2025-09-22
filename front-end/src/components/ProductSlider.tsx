'use client'
import { useState } from 'react'
import { ChevronLeft, ChevronRight, ShoppingCart } from 'lucide-react'
import Link from 'next/link'
import { getFirstImage } from '@/lib/helpers'
import { cartApi } from '@/lib/api'
import { toast } from 'sonner'

interface Product {
  id: string
  name: string
  sales_price: number
  image?: string
}

interface ProductSliderProps {
  products: Product[]
  title: string
}

export default function ProductSlider({ products, title }: ProductSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const itemsPerView = 4

  const nextSlide = () => {
    if (currentIndex + itemsPerView < products.length) {
      setCurrentIndex(prev => prev + itemsPerView)
    }
  }

  const prevSlide = () => {
    if (currentIndex > 1) {
      setCurrentIndex(prev => prev - itemsPerView)
    }
  }

  const canGoNext = currentIndex + itemsPerView < products.length
  const canGoPrev = currentIndex > 0

  const visibleProducts = products.slice(currentIndex, currentIndex + itemsPerView)

  const handleAddToCart = async (e: React.MouseEvent, productId: string, productName: string) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      await cartApi.addItemCart({ product_id: Number(productId), quantity: 1 })
      toast.success('Đã thêm vào giỏ hàng!', {
        description: productName,
        duration: 3000,
      })
    } catch (error) {
      console.error('Error adding to cart:', error)
      toast.error('Có lỗi xảy ra khi thêm vào giỏ hàng')
    }
  }

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold">{title}</h2>
          <div className="flex space-x-2">
            <button
              onClick={prevSlide}
              disabled={!canGoPrev}
              className={`p-2 rounded-full ${
                canGoPrev 
                  ? 'bg-gray-100 hover:bg-gray-200' 
                  : 'bg-gray-50 text-gray-300 cursor-not-allowed'
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={nextSlide}
              disabled={!canGoNext}
              className={`p-2 rounded-full ${
                canGoNext 
                  ? 'bg-gray-100 hover:bg-gray-200' 
                  : 'bg-gray-50 text-gray-300 cursor-not-allowed'
              }`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {visibleProducts.map((item) => (
            <Link key={item.id} href={`/products/${item.id}`}>
              <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all duration-300">
                <div className="h-48 bg-gray-200 flex items-center justify-center overflow-hidden">
                  {getFirstImage(item.image) ? (
                    <img
                      src={getFirstImage(item.image)!}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-gray-500">Không có ảnh</span>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold mb-2">{item.name}</h3>
                  <div className="flex items-center justify-between">
                    <p className="text-red-600 font-bold">{item.sales_price?.toLocaleString()}₫</p>
                    <button
                      onClick={(e) => handleAddToCart(e, item.id, item.name)}
                      className="p-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                      title="Thêm vào giỏ hàng"
                    >
                      <ShoppingCart className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </Link>
          ))}
          {currentIndex + itemsPerView >= products.length && visibleProducts.length < itemsPerView && products.length > 3 &&(
            <Link href="/products">
              <div className="bg-gray-50 rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 border-2 border-dashed border-gray-300">
                <div className="h-48 flex items-center justify-center">
                  <div className="text-center">
                    <ChevronRight className="w-12 h-12 text-gray-700 mx-auto mb-2" />
                    <span className="text-gray-800 font-semibold">Xem tất cả</span>
                  </div>
                </div>
                <div className="p-4 text-center">
                  <h3 className="font-semibold mb-2 text-gray-800">Khám phá thêm</h3>
                  <p className="text-gray-600 text-sm">Xem tất cả sản phẩm</p>
                </div>
              </div>
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}