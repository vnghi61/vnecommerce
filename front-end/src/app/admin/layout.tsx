'use client'
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "../../playout/SiderBar"
import { useAuth } from '@/contexts/AuthContext'
import { useRouter, usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Bell, User, LogOut } from "lucide-react"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, isAdmin, loading, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  // Nếu là trang login, không áp dụng layout
  if (pathname === '/admin/login') {
    return <>{children}</>
  }

  useEffect(() => {
    console.log(isAdmin)
    if (!loading && !isAdmin) {
      router.push('/admin/login')
    }
  }, [loading, isAdmin, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Đang tải...</p>
        </div>
      </div>
    )
  }

  // if (!isAdmin) {
  //   return null
  // }

  const handleNavigate = (page: string) => {
    const routeMap: Record<string, string> = {
      'dashboard': '/admin/dashboard',
      'consultation': '/admin/consultation',
      'brand': '/admin/brand',
      'unit': '/admin/unit',
      'category': '/admin/category',
      'products': '/admin/products',
      'orders': '/admin/orders',
      'customers': '/admin/customers',
      'news-category': '/admin/news-category',
      'news': '/admin/news',
      'settings': '/admin/settings'
    }
    router.push(routeMap[page] || '/admin/dashboard')
  }

  return (
    <SidebarProvider>
      <AppSidebar onNavigate={handleNavigate} />
      <div className="flex-1 flex flex-col">
        <header className="border-b bg-background px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon">
                <Bell className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span className="text-sm">{user?.name}</span>
                <Badge variant="secondary">Admin</Badge>
              </div>
              <Button variant="ghost" size="icon" onClick={logout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </SidebarProvider>
  )
}