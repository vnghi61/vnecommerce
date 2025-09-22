'use client'
import { useEffect, useState, Suspense } from 'react'
import { Filter, Grid, List } from 'lucide-react'
import Link from 'next/link'
import { categoryApi, productApi } from '@/lib/api'
import { useSearchParams } from 'next/navigation'
import { getFirstImage } from '@/lib/helpers'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination"

function ProductsContent() {
  interface ProductListResponse { data: any[]; totalPages?: number }
  interface CategoryListResponse { data: any[] }

  const [products, setListProduct] = useState<ProductListResponse | null>(null)
  const [categories, setListCategory] = useState<CategoryListResponse | null>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [sortBy, setSortBy] = useState('name')
  const [filterCategory, setFilterCategory] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const searchParams = useSearchParams()
  const searchQuery = searchParams.get('search') || ''
  const categoryId = searchParams.get('category_id') || ''

  const filteredProducts = products?.data && products.data.length > 0 
    ? products.data.filter(product => 
        filterCategory === 'all' || product.category_id?.toString() === filterCategory
      )
    : []  

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
  }

  const getListProduct = async (search = '', categoryId = '', page = 1, limit = 12) => {
    try {
      const params: any = { page, limit }
      if (search) params.search = search
      if (categoryId) params.category_id = categoryId
      
      const result = await productApi.getProduct(params);
      if (result) setListProduct(result.data as ProductListResponse);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const getListCategory = async () => {
    try {
      const result = await categoryApi.getCategory();
      if (result) setListCategory(result.data as CategoryListResponse);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  useEffect(() => {
    getListProduct(searchQuery, categoryId, currentPage);
    getListCategory();
  }, [searchQuery, categoryId, currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {searchQuery ? `Kết quả tìm kiếm: "${searchQuery}"` : 
             categoryId ? `Danh mục: ${categories?.data?.find(cat => cat.id.toString() === categoryId)?.name || 'Không xác định'}` :
             'Danh sách sản phẩm'}
          </h1>
          
          {/* Filters and Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Filter className="w-5 h-5 text-gray-500" />
                <select 
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {categories?.data?.map(category => (
                    <option key={category.id} value={category.id}>
                      {category === 'all' ? 'Tất cả danh mục' : category.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="name">Sắp xếp theo tên</option>
                <option value="price-low">Giá thấp đến cao</option>
                <option value="price-high">Giá cao đến thấp</option>
                <option value="rating">Đánh giá cao nhất</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-md ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Products Grid/List */}
        {filteredProducts.length > 0 ? (
          <div className={viewMode === 'grid' 
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
            : 'space-y-4'
          }>
            {filteredProducts.map((product) => (
              <Link key={product.id} href={`/products/${product.id}`}>
                <div className={`bg-white rounded-lg mt-2 shadow-md overflow-hidden hover:shadow-lg transition-shadow cursor-pointer ${
                  viewMode === 'list' ? 'flex' : ''
                }`}>
                  <div className="h-48 bg-gray-200 flex items-center justify-center overflow-hidden">
                    {getFirstImage(product.image) ? (
                      <img
                        src={getFirstImage(product.image)!}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-gray-500">Không có ảnh</span>
                    )}
                  </div>
                  
                  <div className={`p-4 ${viewMode === 'list' ? 'flex-1' : ''}`}>
                    <h3 className="font-semibold text-lg mb-2 line-clamp-2">{product.name}</h3>
                    
                    <div className="flex items-center mb-2">
                      <div className="flex text-yellow-400">
                      </div>
                      <span className="text-sm text-gray-500 ml-2">({product?.reviews})</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-lg font-bold text-red-600">{formatPrice(product?.sales_price)}</span>
                        {product?.sales_price && (
                          <span className="text-sm text-gray-500 line-through ml-2">
                            {formatPrice(product?.sales_price)}
                          </span>
                        )}
                      </div>
                      <button 
                        onClick={(e) => e.preventDefault()}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                      >
                        Mua ngay
                      </button>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {searchQuery ? 'Không tìm thấy sản phẩm' : 'Chưa có sản phẩm nào'}
              </h3>
              <p className="text-gray-600 mb-6">
                {searchQuery 
                  ? `Không có sản phẩm nào phù hợp với từ khóa "${searchQuery}"`
                  : 'Hiện tại chưa có sản phẩm nào trong danh mục này'
                }
              </p>
              {searchQuery && (
                <Link 
                  href="/products" 
                  className="inline-block bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors"
                >
                  Xem tất cả sản phẩm
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Pagination */}
        {filteredProducts.length > 0 && (products?.totalPages ?? 0) > 1 && (
          <div className="mt-12">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious 
                    onClick={() => handlePageChange(currentPage - 1)}
                    className={currentPage <= 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
                {Array.from({ length: products?.totalPages ?? 0 }, (_, i) => i + 1).map((page) => (
                  <PaginationItem key={page}>
                    <PaginationLink 
                      onClick={() => handlePageChange(page)}
                      isActive={page === currentPage}
                      className="cursor-pointer"
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext 
                    onClick={() => handlePageChange(currentPage + 1)}
                  className={currentPage >= (products?.totalPages ?? 0) ? "pointer-events-none opacity-50" : "cursor-pointer"}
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

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang tải...</p>
        </div>
      </div>
    }>
      <ProductsContent />
    </Suspense>
  )
}