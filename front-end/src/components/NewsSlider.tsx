'use client'
import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { getFirstImage } from '@/lib/helpers'

interface News {
  id: string | number
  name: string
  content: string
  image?: string
}

interface NewsSliderProps {
  news: News[]
  title: string
}

export default function NewsSlider({ news, title }: NewsSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const itemsPerView = 3

  const nextSlide = () => {
    if (currentIndex + itemsPerView < news.length) {
      setCurrentIndex(prev => prev + itemsPerView)
    }
  }

  const prevSlide = () => {
    if (currentIndex > 1) {
      setCurrentIndex(prev => prev - itemsPerView)
    }
  }

  const canGoNext = currentIndex + itemsPerView < news.length
  const canGoPrev = currentIndex > 0

  const visibleNews = news.slice(currentIndex, currentIndex + itemsPerView)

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
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {visibleNews.map((item) => (
            <Link key={String(item.id)} href={`/news/${String(item.id)}`}>
              <article className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all duration-300">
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
                <div className="p-6">
                  <h3 className="font-semibold text-lg mb-2">{item.name}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">{item.content}</p>
                  <span className="text-blue-600 text-sm font-medium">
                    Đọc thêm →
                  </span>
                </div>
              </article>
            </Link>
          ))}
          {currentIndex + itemsPerView >= news.length && visibleNews.length < itemsPerView && news.length > 3 &&(
            <Link href="/news">
              <article className="bg-gray-50 rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 border-2 border-dashed border-gray-300">
                <div className="h-48 flex items-center justify-center">
                  <div className="text-center">
                    <ChevronRight className="w-12 h-12 text-gray-700 mx-auto mb-2" />
                    <span className="text-gray-800 font-semibold">Xem tất cả</span>
                  </div>
                </div>
                <div className="p-6 text-center">
                  <h3 className="font-semibold text-lg mb-2 text-gray-800">Khám phá thêm</h3>
                  <p className="text-gray-600 text-sm mb-4">Xem tất cả tin tức</p>
                  <span className="text-gray-700 text-sm font-medium">
                    Xem thêm →
                  </span>
                </div>
              </article>
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}