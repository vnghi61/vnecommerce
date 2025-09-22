'use client'

import { DataTable, Column } from "@/components/ui/data-table"
import { useCrud } from "@/hooks/useCrud"
import { ViewDialog } from "./ViewDialog"
import { formatDate, getOrderStatus, getOrderPayment } from "@/lib/helpers"

interface Order {
  id: number
  invoice_number: string
  order_status: string
  payment_method: string
  payment_status: string
  total: number
  subtotal: number
  discount?: number
  shipping_fee?: number
  note?: string
  created_at: string
  user: {
    id: number
    name: string
    email: string
  }
  order_items: Array<{
    id: number
    product_id: number
    quantity: number
    price: number
    image: string
    product: {
      name: string
    }
  }>
  order_address: {
    name: string
    phone: string
    email: string
    address: string
    city: string
    district: string
    ward: string
  }
}

export default function ProductsPage() {
  const orderCrud = useCrud<Order>({
    apiUrl: 'orders',
  })
  
  const orderColumns: Column<Order>[] = [
    { key: 'invoice_number', label: 'Mã hóa đơn' },
    { key: 'user', 
      label: 'Khách hàng',
      render: (value) => value?.name
    },
    { 
      key: 'subtotal', 
      label: 'Tạm tính',
      render: (value) => `${value?.toLocaleString()}₫`
    },
    { 
      key: 'discount', 
      label: 'Giảm giá',
      render: (value) => `${value?.toLocaleString()}₫`
    },
    { 
      key: 'total', 
      label: 'Tổng tiền', 
      render: (value) => `${value?.toLocaleString()}₫`
    },
    { 
      key: 'order_status', 
      label: 'Trạng thái đơn hàng ',
      render: (value) => getOrderStatus(value)
    },
    { 
      key: 'payment_status', 
      label: 'Trạng thái thanh toán ',
      render: (value) => getOrderPayment(value)
    },
    { 
      key: 'created_at',
      label: 'Ngày tạo',
      render: (value) => formatDate(value)
    }
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Quản lý đơn hàng</h2>
        <p className="text-muted-foreground">Danh sách và quản lý đơn hàng</p>
      </div>
      <DataTable
        data={orderCrud.data}
        columns={orderColumns}
        onView={(item) => console.log('Viewing:', item)}
        onSearch={orderCrud.search}
        loading={orderCrud.loading}
        pagination={orderCrud.pagination}
        storageKey="orders"
        viewTemplate="drawer"
        viewDialog={(order, onClose) => (
          <ViewDialog
            order={order}
            onClose={onClose}
          />
        )}
      />
    </div>
  )
}