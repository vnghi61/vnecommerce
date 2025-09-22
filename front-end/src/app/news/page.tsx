'use client'
import { useEffect, useState } from 'react'
import { Calendar, User, Eye } from 'lucide-react'
import Link from 'next/link'
import { newsApi } from '@/lib/api'
import { getFirstImage, formatDate } from '@/lib/helpers'
import NewsSlider from '@/components/NewsSlider'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

interface NewsArticle {
  id: number
  name: string
  content: string
  image?: string
  view: number
  created_at: string
  user?: { name: string }
  category?: { name: string }
}

export default function NewsPage() {
  const [news, setNews] = useState<NewsArticle[]>([])
  const [regularNews, setRegularNews] = useState<NewsArticle[]>([])
  const [loading, setLoading] = useState(true)
  const [regularLoading, setRegularLoading] = useState(false)
  const [pagination, setPagination] = useState({ page: 1, total: 0, limit: 6 })

  const getNews = async () => {
    try {
      setLoading(true)
      const result = await newsApi.getNews({ limit: 6 })
      if (result?.data) {
        setNews(result.data.data || [])
      }
    } catch (error) {
      console.error('Error fetching news:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRegularNews = async (page = 1) => {
    try {
      setRegularLoading(true)
      const result = await newsApi.getNews({ page, limit: pagination.limit })
      if (result?.data) {
        setRegularNews(result.data.data || [])
        setPagination(prev => ({
          ...prev,
          page,
          total: result.data.total || 0
        }))
      }
    } catch (error) {
      console.error('Error fetching regular news:', error)
    } finally {
      setRegularLoading(false)
    }
  }

  useEffect(() => {
    getNews()
    getRegularNews()
  }, [])

  const featuredNews = news
  const totalPages = Math.ceil((pagination.total - 2) / pagination.limit)
  const canGoPrev = pagination.page > 1
  const canGoNext = pagination.page < totalPages

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Tin tức</h1>
          <p className="text-gray-600">Cập nhật những thông tin mới nhất về sản phẩm và xu hướng</p>
        </div>

        {/* Featured News */}
        {loading ? (
          <div className="text-center py-8 mb-12">
            <div className="text-gray-500">Đang tải tin nổi bật...</div>
          </div>
        ) : (
          <div className="mb-12">
            <NewsSlider news={featuredNews} title="Tin nổi bật" />
          </div>
        )}

        {/* Regular News */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Tin tức khác</h2>
          {regularLoading ? (
            <div className="text-center py-8">
              <div className="text-gray-500">Đang tải...</div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {regularNews.map((article) => (
              <Link key={article.id} href={`/news/${article.id}`}>
                <article className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
                <div className="h-48 bg-gray-200 flex items-center justify-center overflow-hidden">
                  {getFirstImage(article.image) ? (
                    <img
                      src={getFirstImage(article.image)!}
                      alt={article.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-gray-500">Không có ảnh</span>
                  )}
                </div>
                  <div className="p-4">
                    <div className="flex items-center text-xs text-gray-500 mb-2">
                      <Calendar className="w-3 h-3 mr-1" />
                      <span className="mr-3">{formatDate(article.created_at)}</span>
                      <Eye className="w-3 h-3 mr-1" />
                      <span>{article.view}</span>
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                      {article.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {article.content?.substring(0, 100)}...
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                        {article.category?.name || 'Tin tức'}
                      </span>
                      <span className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                        Xem →
                      </span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {!regularLoading && totalPages > 1 && (
          <div className="mt-12">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious 
                    onClick={() => getRegularNews(pagination.page - 1)}
                    className={!canGoPrev ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <PaginationItem key={page}>
                    <PaginationLink 
                      onClick={() => getRegularNews(page)}
                      isActive={page === pagination.page}
                      className="cursor-pointer"
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext 
                    onClick={() => getRegularNews(pagination.page + 1)}
                    className={!canGoNext ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>
    </div>
  )
}