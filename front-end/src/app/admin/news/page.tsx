'use client'

import { DataTable, Column } from "@/components/ui/data-table"
import { NewsForm, News } from "./NewsForm"
import { useCrud } from "@/hooks/useCrud"
import { ViewDialog } from "./ViewDialog"
import { formatDate, getFirstImage } from "@/lib/helpers"
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog"
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';

export default function ProductsPage() {
  const newsCrud = useCrud<News>({
    apiUrl: 'news',
  })
  
  const productColumns: Column<News>[] = [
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
    { key: 'name', label: 'Tiêu đề' },
    { 
      key: 'created_at',
      label: 'Ngày đăng',
      render: (value) => formatDate(value)
    },
    { key: 'user',
      label: 'Người đăng',
      render: (value) => value?.name
    },
    { 
      key: 'view', 
      label: 'Số lượt xem', 
      render: (value) => `${value?.toLocaleString()}`
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Quản lý tin tức</h2>
        <p className="text-muted-foreground">Danh sách và quản lý tin tức</p>
      </div>
      <DataTable
        data={newsCrud.data}
        columns={productColumns}
        onView={(item) => console.log('Viewing:', item)}
        onAdd={async (item) => { await newsCrud.create(item) }}
        onBulkDelete={newsCrud.removeMutiple}
        onEdit={newsCrud.update}
        storageKey="news"
        onDelete={newsCrud.remove}
        onSearch={newsCrud.search}
        loading={newsCrud.loading}
        pagination={newsCrud.pagination}
        addButtonText="Thêm tin tức"
        editForm={(news, onSubmit, onClose) => (
          <NewsForm
            news={news}
            onSubmit={onSubmit}
            onClose={onClose}
          />
        )}
        viewDialog={(news, onClose) => (
          <ViewDialog
            news={news}
            onClose={onClose}
          />
        )}
      />
    </div>
  )
}