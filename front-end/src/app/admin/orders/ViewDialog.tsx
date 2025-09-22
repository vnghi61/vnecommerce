import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"

interface OrderItem {
  id: number
  product_id: number
  quantity: number
  price: number
  image: string
  product: {
    name: string
  }
}

interface OrderAddress {
  name: string
  phone: string
  email: string
  address: string
  city: string
  district: string
  ward: string
}

interface Order {
  id: number
  invoice_number: string
  order_status: string
  payment_method: string
  total: number
  subtotal: number
  shipping_fee?: number
  note?: string
  created_at: string
  order_items: OrderItem[]
  order_address: OrderAddress
  user: {
    name: string
    email: string
  }
}

interface ViewDialogProps {
  order: Order
  onClose: () => void
}

export function ViewDialog({ order, onClose }: ViewDialogProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'confirmed': return 'bg-blue-100 text-blue-800'
      case 'shipping': return 'bg-purple-100 text-purple-800'
      case 'delivered': return 'bg-green-100 text-green-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6 h-100 overflow-auto">
      {/* Order Info */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Mã đơn hàng</Label>
          <Input value={order.invoice_number} disabled className="mt-1" />
        </div>
        <div>
          <Label>Trạng thái</Label>
          <div className="mt-1">
            <Badge className={getStatusColor(order.order_status)}>
              {order.order_status}
            </Badge>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Ngày đặt</Label>
          <Input value={formatDate(order.created_at)} disabled className="mt-1" />
        </div>
        <div>
          <Label>Phương thức thanh toán</Label>
          <Input value={order.payment_method === 'cod' ? 'COD' : order.payment_method} disabled className="mt-1" />
        </div>
      </div>

      {/* Shipping Address */}
      <div className="border-t pt-4">
        <h3 className="text-lg font-semibold mb-3">Địa chỉ giao hàng</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Tên người nhận</Label>
            <Input value={order.order_address.name} disabled className="mt-1" />
          </div>
          <div>
            <Label>Số điện thoại</Label>
            <Input value={order.order_address.phone} disabled className="mt-1" />
          </div>
        </div>
        <div className="mt-4">
          <Label>Địa chỉ</Label>
          <Input value={order.order_address.address} disabled className="mt-1" />
        </div>
      </div>

      {/* Order Items */}
      <div className="border-t pt-4">
        <h3 className="text-lg font-semibold mb-3">Sản phẩm đặt hàng</h3>
        <div className="space-y-3">
          {order.order_items.map((item) => (
            <div key={item.id} className="flex items-center space-x-4 p-3 border rounded-lg">
              <img
                src={item.image || '/placeholder.jpg'}
                alt={item.product?.name}
                className="w-16 h-16 object-cover rounded-md"
              />
              <div className="flex-1">
                <h4 className="font-medium">{item.product?.name}</h4>
                <p className="text-sm text-gray-600">
                  Số lượng: {item.quantity} × {formatPrice(item.price)}
                </p>
                <p className="text-sm font-medium">
                  Thành tiền: {formatPrice(item.quantity * item.price)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order Summary */}
      <div className="border-t pt-4">
        <h3 className="text-lg font-semibold mb-3">Tổng kết đơn hàng</h3>
        <div className="space-y-2">
          <div className="flex justify-between font-bold text-lg">
            <span>Tổng cộng:</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>

      {/* Note */}
      {order.note && (
        <div className="border-t pt-4">
          <Label>Ghi chú</Label>
          <Input value={order.note} disabled className="mt-1" />
        </div>
      )}
      
      <div className="sticky bottom-0 bg-white py-2 flex justify-end gap-2 border-t">
        <Button type="button" variant="outline" onClick={onClose}>
          Đóng
        </Button>
      </div>
    </div>
  )
}