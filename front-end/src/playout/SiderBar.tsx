import React from "react"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
  } from "@/components/ui/sidebar"
  import { Home, ShoppingCart, Package, Users, Settings, Newspaper, SquaresUnite, Album, LogOut, Megaphone, Scale, Rows3 } from "lucide-react"
  import { useAuth } from '@/contexts/AuthContext'
  
  const items = [
    {
      title: "Trang chủ",
      url: "/",
      icon: Home,
    },
    {
      title: "Tư vấn",
      url: "/consultation",
      icon: Megaphone,
    },
    {
      title: "Đơn vị",
      url: "/unit",
      icon: Scale,
    },
    {
      title: "Thương hiệu",
      url: "/brand",
      icon: SquaresUnite
    },
    {
      title: "Danh mục",
      url: "/category",
      icon: Album,
    },
    {
      title: "Sản phẩm",
      url: "/products",
      icon: Package,
    },
    {
      title: "Đơn hàng",
      url: "/orders",
      icon: ShoppingCart,
    },
    {
      title: "Khách hàng",
      url: "/customers",
      icon: Users,
    },
    {
      title: "Danh mục tin tức",
      url: "/news-category",
      icon: Rows3,
    },
    {
      title: "Tin tức",
      url: "/news",
      icon: Newspaper,
    },
    {
      title: "Cài đặt",
      url: "/settings",
      icon: Settings,
    },
  ]
  
  interface AppSidebarProps {
    onNavigate?: (page: string) => void
  }
  
  export const AppSidebar = React.memo(function AppSidebar({ onNavigate }: AppSidebarProps) {
    const { logout } = useAuth()
    
    return (
      <Sidebar>
        <SidebarHeader>
          <h2 className="px-4 py-2 text-lg font-semibold">VN E-Commerce</h2>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Menu chính</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      onClick={() => {
                        const pageMap: Record<string, string> = {
                          '/': 'dashboard',
                          '/consultation': 'consultation',
                          '/brand': 'brand',
                          '/unit': 'unit',
                          '/category': 'category',
                          '/products': 'products',
                          '/orders': 'orders',
                          '/customers': 'customers',
                          '/news-category': 'news-category',
                          '/news': 'news',
                          '/settings': 'settings'
                        }
                        onNavigate?.(pageMap[item.url] || 'dashboard')
                      }}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton 
              onClick={logout} 
              className="text-muted-600 hover:bg-black hover:text-white">
              <LogOut />
              <span>Đăng xuất</span>
            </SidebarMenuButton>
          </SidebarMenuItem>

          </SidebarMenu>
          <div className="px-4 py-2 text-sm text-muted-foreground">
            © 2025 VN E-Commerce
          </div>
        </SidebarFooter>
      </Sidebar>
    )
  })