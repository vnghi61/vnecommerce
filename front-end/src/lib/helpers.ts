export const formatDate = (dateString: string | null | undefined) => {
  if (!dateString) return 'Chưa có ngày'
  return new Date(dateString).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export const formatCurrency = (amount: number | null | undefined) => {
  if (!amount) return '0₫'
  return `${amount.toLocaleString('vi-VN')}₫`
}

export const formatBoolean = (value: boolean | null | undefined) => {
  return value ? 'Có' : 'Không'
}

export const getFirstImage = (imageString: string | null | undefined) => {
  if (!imageString || typeof imageString !== 'string') return null
  const images = imageString.split(',').filter(img => img.trim())
  return images.length > 0 ? images[0].trim() : null
}

export const getOrderStatus = (status: string | null | undefined) => {
  if(!status) return 'Chưa có trạng thái'
  else if(status == 'pending') return 'Đang chờ'
  else if(status == 'processing') return 'Đang xử lý'
  else if(status == 'completed') return 'Đã hoàn thành'
  else if(status == 'cancelled') return 'Đã hủy'
  else return 'Không xác định'
}

export const getOrderPayment = (status: string | null | undefined) => {
  if(!status) return 'Chưa có trạng thái'
  else if(status == 'paid') return 'Đã thanh toán'
  else if(status == 'unpaid') return 'Chưa thanh toans'
  else return 'Không xác định'
}