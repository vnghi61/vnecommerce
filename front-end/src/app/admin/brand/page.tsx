'use client'

import { DataTable, Column } from "@/components/ui/data-table"
import { CategoryForm, Category } from "./BrandForm"
import { useCrud } from "@/hooks/useCrud"
import { ViewDialog } from "./ViewDialog"
import { formatDate } from "@/lib/helpers"

export default function CategoryPage() {
  const brandCrud = useCrud<Category>({
    apiUrl: 'brands',
  })
  
  const categoryColumns: Column<Category>[] = [
    { key: 'name', label: 'Tên thương hiệu' },
    { key: 'slug', label: 'Slug' },
    { 
      key: 'created_at',
      label: 'Ngày tạo',
      render: (value) => formatDate(value)
    }
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Quản lý thương hiệu</h2>
        <p className="text-muted-foreground">Danh sách và quản lý thương hiệu</p>
      </div>
      <DataTable
        data={brandCrud.data}
        columns={categoryColumns}
        onView={(item) => console.log('Viewing:', item)}
        onAdd={async (item) => { await brandCrud.create(item) }}
        onBulkDelete={brandCrud.removeMutiple}
        onEdit={brandCrud.update}
        onDelete={brandCrud.remove}
        onSearch={brandCrud.search}
        loading={brandCrud.loading}
        pagination={brandCrud.pagination}
        addButtonText="Thêm thương hiệu"
        storageKey="brands"
        editForm={(brand, onSubmit, onClose) => (
          <CategoryForm
            category={brand}
            onSubmit={onSubmit}
            onClose={onClose}
          />
        )}
        viewDialog={(brand, onClose) => (
          <ViewDialog
            brand={brand}
            onClose={onClose}
          />
        )}
      />
    </div>
  )
}