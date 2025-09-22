'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  ShoppingCart,
  User,
  ChevronDown,
  Package,
  UserCircle,
  LogOut,
  Settings
} from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { categoryApi } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'

export default function Header() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectCategory, setselectCategory] = useState('')
  type Category = { id: number; name: string; slug: string }
  const [categories, setListCategory] = useState<{ data: Category[] }>({ data: [] });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { user, isLoggedIn, isAdmin, logout } = useAuth()


  const router = useRouter()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  const getListCategory = async () => {
    try {
      const result = await categoryApi.getCategory();
      if (result) {
        setListCategory(result.data);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  useEffect(() => {
    getListCategory();
  }, []);

  return (
    <header className="bg-gray-800 shadow-md">
      {/* Top Block - Original Header */}
      <div className="w-full p-2 px-4 sm:px-6 lg:px-8">
        <div className="md:grid md:grid-cols-12 flex justify-between items-center h-16 gap-4">
          {/* Logo - 2 columns */}
          <div className="col-span-4 md:col-span-2">
            <Link
              href="/"
              className="text-xl sm:text-2xl font-bold text-white"
            >
              VN E-Commerce
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden col-span-10 flex justify-end">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-white hover:text-gray-300"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>

          {/* Category Select - 2 columns */}
          <div className="hidden md:block col-span-2">
            <Select value={selectCategory} onValueChange={(value) => {
              setselectCategory(value)
              const selectedCat = categories?.data?.find(cat => cat.slug === value)
              if (selectedCat) {
                router.push(`/products?category_id=${selectedCat.id}`)
              }
            }}>
              <SelectTrigger className="w-50 border-2 text-white bg-gray-700 border-gray-600">
                <SelectValue placeholder="Danh mục" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border border-gray-300 bg-white shadow-lg">
                {categories?.data?.map((cat: any) => (
                  <SelectItem
                    key={cat.id}
                    value={cat.slug}
                    className="cursor-pointer hover:bg-blue-100"
                  >
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Search Bar - 4 columns */}
          <div className="hidden md:block col-span-6">
            <form onSubmit={handleSearch} className="relative">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-600 rounded-md leading-5 bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:placeholder-gray-300 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Tìm kiếm sản phẩm..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </form>
          </div>

          {/* Auth Section - 3 columns */}
          <div className="hidden md:flex col-span-2 items-center justify-end space-x-3">
            {user?.avatar ? (
              <>
                <Avatar>
                  <AvatarImage sizes="100px" src={user.avatar} />
                  <AvatarFallback>CN</AvatarFallback>
                </Avatar>
                <AuthSection />
              </>
            ) : (
              <>
                <User className="w-8 h-8 p-1 text-white" />
                <AuthSection />
              </>
            )}
          </div>

        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-gray-200">
            <div className="space-y-4 pt-4">
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  className="block w-52 px-3 py-2 border border-gray-300 rounded-md placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="Tìm kiếm..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </form>

              {/* Mobile navigation */}
              <div className="flex flex-col space-y-2 pt-4 border-t border-gray-200">
                <MobileAuthSection />
                <Link href="/cart" className="text-gray-700 hover:text-blue-600 font-medium py-2">
                  Giỏ hàng
                </Link>
                <Link href="/news" className="text-gray-700 hover:text-blue-600 font-medium py-2">
                  Tin tức
                </Link>
                <Link href="/products" className="text-gray-700 hover:text-blue-600 font-medium py-2">
                  Sản phẩm
                </Link>
                <Link href="/contact" className="text-gray-700 hover:text-blue-600 font-medium py-2">
                  Liên hệ
                </Link>
                <Link href="/bestsellers" className="text-gray-700 hover:text-blue-600 font-medium py-2">
                  Bán chạy
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Block - Navigation Menu */}
      <div className="hidden md:block bg-gray-700 border-t p-2 border-gray-600">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <nav className="flex justify-between h-12">
            <div className='flex space-x-4 lg:space-x-8'>
              <Link href="/products" className="flex items-center text-gray-300 hover:text-white font-medium text-sm lg:text-base">
                Sản phẩm
              </Link>
              <Link href="/news" className="flex items-center text-gray-300 hover:text-white font-medium text-sm lg:text-base">
                Tin tức
              </Link>
              <Link href="/contact" className="flex items-center text-gray-300 hover:text-white font-medium text-sm lg:text-base">
                Liên hệ
              </Link>
            </div>
            <div className='flex space-x-4 lg:space-x-8'>
              <Link href="/cart" className="flex items-center text-gray-300 hover:text-white font-medium text-sm lg:text-base">
               <ShoppingCart className='mx-3 w-5' /> Giỏ hàng
              </Link>
            </div>
          </nav>
        </div>
      </div>
    </header>
  )
}

function AuthSection() {
  const { user, loading, isAdmin, logout } = useAuth()

  if (user && !loading) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center space-x-2 text-white hover:text-gray-300 focus:outline-none">
          <span className="font-medium text-sm">
            Xin chào, {user.name}
          </span>
          <ChevronDown className="w-4 h-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-48" align="end">
          {isAdmin ? (
            <DropdownMenuItem asChild>
              <Link href="/admin/dashboard" className="flex items-center">
                <Settings className="w-4 h-4 mr-2" />
                Dashboard
              </Link>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem asChild>
              <Link href="/profile" className="flex items-center">
                <UserCircle className="w-4 h-4 mr-2" />
                Hồ sơ
              </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem asChild>
            <Link href="/orders" className="flex items-center">
              <Package className="w-4 h-4 mr-2" />
              Đơn hàng của tôi
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={logout} className="flex items-center text-red-600">
            <LogOut className="w-4 h-4 mr-2" />
            Đăng xuất
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }
  
  return (
    <div className="flex flex-col">
      <span className="font-medium text-white text-sm">Tài khoản</span>
      <div className="flex space-x-2 text-xs text-gray-300">
        <Link href="/login" className="hover:text-white">
          Đăng nhập
        </Link>
        <span>/</span>
        <Link href="/register" className="hover:text-white">
          Đăng ký
        </Link>
      </div>
    </div>
  )
}

function MobileAuthSection() {
  const { user, isLoggedIn, isAdmin, logout } = useAuth()
  
  if (isLoggedIn && user) {
    return (
      <>
        {isAdmin ? (
          <Link href="/admin/dashboard" className="text-gray-700 hover:text-blue-600 font-medium py-2">
            Dashboard ({user.name})
          </Link>
        ) : (
          <Link href="/profile" className="text-gray-700 hover:text-blue-600 font-medium py-2">
            Hồ sơ ({user.name})
          </Link>
        )}
        <Link href="/orders" className="text-gray-700 hover:text-blue-600 font-medium py-2">
          Đơn hàng của tôi
        </Link>
        <button onClick={logout} className="text-left text-gray-700 hover:text-blue-600 font-medium py-2">
          Đăng xuất
        </button>
      </>
    )
  }
  
  return (
    <Link href="/login" className="text-gray-700 hover:text-blue-600 font-medium py-2">
      Đăng nhập
    </Link>
  )
}