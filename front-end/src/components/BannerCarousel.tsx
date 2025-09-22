'use client'
import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface Banner {
  id: number
  title: string
  subtitle: string
  buttonText: string
  buttonLink: string
  bgColor: string
}

const banners: Banner[] = [
  {
    id: 1,
    title: "Chào mừng đến VN E-Commerce",
    subtitle: "Khám phá hàng ngàn sản phẩm chất lượng với giá tốt nhất",
    buttonText: "Mua sắm ngay",
    buttonLink: "/products",
    bgColor: "from-blue-600 to-purple-600"
  },
  {
    id: 2,
    title: "Siêu Sale 50% - Chỉ hôm nay!",
    subtitle: "Giảm giá sốc cho tất cả sản phẩm điện tử và thời trang",
    buttonText: "Xem ưu đãi",
    buttonLink: "/products",
    bgColor: "from-red-500 to-pink-600"
  },
  {
    id: 3,
    title: "Công nghệ mới nhất 2024",
    subtitle: "Trải nghiệm những sản phẩm công nghệ tiên tiến nhất",
    buttonText: "Khám phá ngay",
    buttonLink: "/products",
    bgColor: "from-green-500 to-teal-600"
  },
  {
    id: 4,
    title: "Miễn phí vận chuyển toàn quốc",
    subtitle: "Đặt hàng ngay hôm nay và nhận hàng tận nơi miễn phí",
    buttonText: "Đặt hàng ngay",
    buttonLink: "/products",
    bgColor: "from-orange-500 to-yellow-500"
  }
]

export default function BannerCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0)

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length)
  }

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length)
  }

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
  }

  useEffect(() => {
    const interval = setInterval(nextSlide, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <section className="relative h-96 md:h-[500px] overflow-hidden">
      {banners.map((banner, index) => (
        <div
          key={banner.id}
          className={`absolute inset-0 bg-gradient-to-r ${banner.bgColor} text-white transition-transform duration-500 ease-in-out ${
            index === currentIndex ? 'translate-x-0' : 
            index < currentIndex ? '-translate-x-full' : 'translate-x-full'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-center text-center">
            <div>
              <h1 className="text-3xl md:text-6xl font-bold mb-4">
                {banner.title}
              </h1>
              <p className="text-lg md:text-xl mb-8 max-w-2xl mx-auto">
                {banner.subtitle}
              </p>
              <a
                href={banner.buttonLink}
                className="inline-block bg-white text-gray-800 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                {banner.buttonText}
              </a>
            </div>
          </div>
        </div>
      ))}

      {/* Navigation Buttons */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/20 hover:bg-black/40 text-white p-2 rounded-full transition-colors"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/20 hover:bg-black/40 text-white p-2 rounded-full transition-colors"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
        {banners.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-colors ${
              index === currentIndex ? 'bg-white' : 'bg-white/50'
            }`}
          />
        ))}
      </div>
    </section>
  )
}