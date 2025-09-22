'use client'

import { DataTable, Column } from "@/components/ui/data-table"
import { ProductForm, Product } from "./ProductForm"
import { useCrud } from "@/hooks/useCrud"
import { ViewDialog } from "./ViewDialog"
import { Switch } from "@/components/ui/switch"
import { formatDate, getFirstImage } from "@/lib/helpers"
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog"
import { VisuallyHidden } from "@radix-ui/react-visually-hidden"

export default function ProductsPage() {
  const productCrud = useCrud<Product>({
    apiUrl: 'products',
  })
  
  const productColumns: Column<Product>[] = [
    {
      key: 'image',
      label: 'Hình ảnh',
      render: (value) => {
        const firstImage = getFirstImage(value)
        return <Dialog>
        <DialogTrigger asChild>
          {firstImage ? (
            <img
              src={firstImage}
              alt="Product"
              className="w-12 h-12 object-cover rounded cursor-pointer hover:opacity-80"
            />
          ) : (
            <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-500 cursor-pointer">
              No img
            </div>
          )}
        </DialogTrigger>
  
        <DialogContent className="max-w-4xl p-2 bg-transparent border-0 shadow-none">
          <VisuallyHidden>
            <DialogTitle>Xem ảnh sản phẩm</DialogTitle>
          </VisuallyHidden>
          <div className="relative flex justify-center items-center">
            <img
              src={firstImage}
              alt="Preview"
              className="max-h-[80vh] rounded-lg shadow-lg"
            />
            <button
              className="absolute top-2 right-2 bg-black bg-opacity-50 rounded-full p-1 text-white hover:bg-opacity-70"
              onClick={(e) => {
                e.stopPropagation()
                const btn = document.querySelector('[data-state="open"] button')
                ;(btn as HTMLButtonElement)?.click()
              }}
            >
            </button>
          </div>
        </DialogContent>
      </Dialog>
      }
    },
    { key: 'name', label: 'Tên sản phẩm' },
    { key: 'item_code', label: 'Mã sản phẩm' },
    { 
      key: 'sales_price', 
      label: 'Giá bán', 
      render: (value) => `${value?.toLocaleString()}₫`
    },
    { 
      key: 'purchase_price', 
      label: 'Giá nhập', 
      render: (value) => `${value?.toLocaleString()}₫`
    },
    { 
      key: 'category', 
      label: 'Danh mục',
      render: (value) => value?.name || 'Chưa có danh mục'
    },
    { 
      key: 'brand', 
      label: 'Thương hiệu',
      render: (value) => value?.name || 'Chưa có thương hiệu'
    },
    { 
      key: 'quantity', 
      label: 'Số lượng',
      render: (value, item) => {
        const quantity = value ?? 0
        const unitName = item.unit?.name || 'Chưa có đơn vị'
        return `${quantity} ${unitName}`
      }
    },
    { 
      key: 'display', 
      label: 'Hiển thị',
      render: (value, item) => (
        <Switch 
          checked={value} 
          onCheckedChange={(checked) => {
            productCrud.update(item.id, { display: checked })
          }}
        />
      )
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
        <h2 className="text-2xl font-bold">Quản lý sản phẩm</h2>
        <p className="text-muted-foreground">Danh sách và quản lý sản phẩm</p>
      </div>
      <DataTable
        data={productCrud.data}
        columns={productColumns}
        onView={(item) => console.log('Viewing:', item)}
        onAdd={async (item) => { await productCrud.create(item) }}
        onBulkDelete={productCrud.removeMutiple}
        onEdit={productCrud.update}
        onDelete={productCrud.remove}
        onSearch={productCrud.search}
        loading={productCrud.loading}
        pagination={productCrud.pagination}
        addButtonText="Thêm sản phẩm"
        storageKey="products"
        viewTemplate="drawer"
        editForm={(product, onSubmit, onClose) => (
          <ProductForm
            product={product}
            onSubmit={onSubmit}
            onClose={onClose}
          />
        )}
        viewDialog={(product, onClose) => (
          <ViewDialog
            product={product}
            onClose={onClose}
          />
        )}
      />
    </div>
  )
}