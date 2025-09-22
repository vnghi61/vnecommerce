'use client'

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useEffect, useState } from "react"
import dynamic from 'next/dynamic'
import { Users, Package, FileText, ShoppingCart } from 'lucide-react'
import { dashboardApi } from '@/lib/api'

const Chart = dynamic(() => import('react-apexcharts'), { ssr: false })

interface DashboardStats {
  totalUsers: number
  totalProducts: number
  totalNews: number
  totalOrders: number
  monthlyOrders: number[]
  ordersByStatus: { status: string; count: number }[]
  revenueData: number[]
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalProducts: 0,
    totalNews: 0,
    totalOrders: 0,
    monthlyOrders: [],
    ordersByStatus: [],
    revenueData: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  const fetchDashboardStats = async () => {
    try {
      const response = await dashboardApi.getStats()
      if (response.data) {
        setStats({
          totalUsers: response.data.total_users,
          totalProducts: response.data.total_products,
          totalNews: response.data.total_news,
          totalOrders: response.data.total_orders,
          monthlyOrders: response.data.monthly_orders,
          ordersByStatus: response.data.orders_by_status,
          revenueData: response.data.revenue_data
        })
      }
      setLoading(false)
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
      setLoading(false)
    }
  }

  const monthlyOrdersOptions = {
    chart: {
      type: 'line' as const,
      height: 350,
      toolbar: { show: false }
    },
    stroke: {
      curve: 'smooth' as const,
      width: 3
    },
    colors: ['#3B82F6'],
    xaxis: {
      categories: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12']
    },
    yaxis: {
      title: { text: 'Số đơn hàng' }
    },
    title: {
      text: 'Đơn hàng theo tháng',
      align: 'left' as const
    }
  }

  const orderStatusOptions = {
    chart: {
      type: 'donut' as const,
      height: 350
    },
    labels: ['Chờ xác nhận', 'Đã xác nhận', 'Đang giao', 'Đã giao', 'Đã hủy'],
    colors: ['#FCD34D', '#3B82F6', '#8B5CF6', '#10B981', '#EF4444'],
    title: {
      text: 'Trạng thái đơn hàng',
      align: 'left' as const
    },
    legend: {
      position: 'bottom' as const
    }
  }

  const revenueOptions = {
    chart: {
      type: 'bar' as const,
      height: 350,
      toolbar: { show: false }
    },
    colors: ['#10B981'],
    xaxis: {
      categories: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12']
    },
    yaxis: {
      title: { text: 'Doanh thu (triệu VNĐ)' }
    },
    title: {
      text: 'Doanh thu theo tháng',
      align: 'left' as const
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Người dùng</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+180 người dùng mới</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sản phẩm</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProducts.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+12 sản phẩm mới</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tin tức</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalNews.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+5 bài viết mới</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Đơn hàng</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalOrders.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+20.1% từ tháng trước</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <Chart
              options={monthlyOrdersOptions}
              series={[{ name: 'Đơn hàng', data: stats.monthlyOrders }]}
              type="line"
              height={350}
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <Chart
              options={orderStatusOptions}
              series={stats.ordersByStatus.map(item => item.count)}
              type="donut"
              height={350}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-6">
          <Chart
            options={revenueOptions}
            series={[{ name: 'Doanh thu', data: stats.revenueData }]}
            type="bar"
            height={350}
          />
        </CardContent>
      </Card>
    </div>
  )
}