'use client'
import { useState, useEffect, use } from 'react'
import { Calendar, User, Eye, Share2, ArrowLeft, Tag } from 'lucide-react'
import Link from 'next/link'
import { newsApi } from '@/lib/api'
import { getFirstImage, formatDate } from '@/lib/helpers'

interface NewsDetail {
  id: number
  name: string
  content: string
  image?: string
  view: number
  created_at: string
  user?: { name: string }
  category?: { name: string }
}

export default function NewsDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [news, setNews] = useState<NewsDetail | null>(null)
  const [relatedNews, setRelatedNews] = useState<NewsDetail[]>([])
  const [loading, setLoading] = useState(true)

  const getNewsDetail = async () => {
    try {
      setLoading(true)
      const result = await newsApi.getNewsById(id)
      if (result?.data) {
        setNews(result.data)
      }
    } catch (error) {
      console.error('Error fetching news:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRelatedNews = async () => {
    try {
      const result = await newsApi.getNews({ limit: 4 })
      if (result?.data?.data) {
        setRelatedNews(result.data.data.filter((item: NewsDetail) => item.id.toString() !== id))
      }
    } catch (error) {
      console.error('Error fetching related news:', error)
    }
  }

  useEffect(() => {
    getNewsDetail()
    getRelatedNews()
  }, [id])

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: news?.name,
        url: window.location.href
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      alert('Đã sao chép link bài viết!')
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

  if (!news) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Không tìm thấy bài viết</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link
            href="/news"
            className="inline-flex items-center text-blue-600 hover:text-blue-800"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Quay lại tin tức
          </Link>
        </div>

        {/* Article Header */}
        <article className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Featured Image */}
          <div className="h-64 md:h-80 bg-gray-200 flex items-center justify-center overflow-hidden">
            {getFirstImage(news.image) ? (
              <img
                src={getFirstImage(news.image)!}
                alt={news.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-gray-500">Hình ảnh bài viết</span>
            )}
          </div>

          <div className="p-6 md:p-8">
            {/* Category Badge */}
            <div className="mb-4">
              <span className="inline-block bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full">
                {news.category?.name || 'Tin tức'}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight">
              {news.name}
            </h1>

            {/* Meta Information */}
            <div className="flex flex-wrap items-center text-sm text-gray-600 mb-6 space-x-6">
              <div className="flex items-center">
                <User className="w-4 h-4 mr-1" />
                <span>{news.user?.name || 'Admin'}</span>
              </div>
              <div className="flex items-center">
                <Calendar className="w-4 h-4 mr-1" />
                <span>{formatDate(news.created_at)}</span>
              </div>
              <div className="flex items-center">
                <Eye className="w-4 h-4 mr-1" />
                <span>{news.view} lượt xem</span>
              </div>
            </div>

            {/* Share Button */}
            <div className="mb-8">
              <button
                onClick={handleShare}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Chia sẻ
              </button>
            </div>

            {/* Article Content */}
            <div className="prose prose-lg max-w-none">
              <div className="whitespace-pre-wrap">{news.content}</div>
            </div>


          </div>
        </article>

        {/* Related News */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Tin tức liên quan</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {relatedNews.map((news) => (
              <Link key={news.id} href={`/news/${news.id}`}>
                <article className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                <div className="h-48 bg-gray-200 flex items-center justify-center overflow-hidden">
                  {getFirstImage(news.image) ? (
                    <img
                      src={getFirstImage(news.image)!}
                      alt={news.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-gray-500">Không có ảnh</span>
                  )}
                </div>
                  <div className="p-4">
                    <div className="mb-2">
                      <span className="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                        {news.category?.name || 'Tin tức'}
                      </span>
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                      {news.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {news.content?.substring(0, 100)}...
                    </p>
                    <div className="flex items-center text-xs text-gray-500">
                      <Calendar className="w-3 h-3 mr-1" />
                      <span>{formatDate(news.created_at)}</span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}