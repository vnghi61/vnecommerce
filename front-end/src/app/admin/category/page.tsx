'use client'

import { DataTable, Column } from "@/components/ui/data-table"
import { CategoryForm, Category } from "./CategoryForm"
import { useCrud } from "@/hooks/useCrud"
import { ViewDialog } from "./ViewDialog"
import { formatDate } from "@/lib/helpers"

export default function CategoryPage() {
  const categoryCrud = useCrud<Category>({
    apiUrl: 'categories',
  })
  
  const categoryColumns: Column<Category>[] = [
    { key: 'name', label: 'Tên danh mục' },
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
        <h2 className="text-2xl font-bold">Quản lý danh mục</h2>
        <p className="text-muted-foreground">Danh sách và quản lý danh mục sản phẩm</p>
      </div>
      <DataTable
        data={categoryCrud.data}
        columns={categoryColumns}
        onView={(item) => console.log('Viewing:', item)}
        onAdd={async (item) => { await categoryCrud.create(item) }}
        onBulkDelete={categoryCrud.removeMutiple}
        onEdit={categoryCrud.update}
        onDelete={categoryCrud.remove}
        onSearch={categoryCrud.search}
        loading={categoryCrud.loading}
        pagination={categoryCrud.pagination}
        addButtonText="Thêm danh mục"
        storageKey="categories"
        editForm={(category, onSubmit, onClose) => (
          <CategoryForm
            category={category}
            onSubmit={onSubmit}
            onClose={onClose}
          />
        )}
        viewDialog={(category, onClose) => (
          <ViewDialog
            category={category}
            onClose={onClose}
          />
        )}
      />
    </div>
  )
}