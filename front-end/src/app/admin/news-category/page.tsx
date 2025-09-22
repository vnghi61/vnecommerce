'use client'

import { DataTable, Column } from "@/components/ui/data-table"
import { CategoryForm, Category } from "./CategoryForm"
import { useCrud } from "@/hooks/useCrud"
import { ViewDialog } from "./ViewDialog"
import { formatDate } from "@/lib/helpers"

export default function CategoryPage() {
  const newsCategoryCrud = useCrud<Category>({
    apiUrl: 'news-categories',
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
        <p className="text-muted-foreground">Danh sách và quản lý danh mục tin tức</p>
      </div>
      <DataTable
        data={newsCategoryCrud.data}
        columns={categoryColumns}
        onView={(item) => console.log('Viewing:', item)}
        onAdd={async (item) => { await newsCategoryCrud.create(item) }}
        onBulkDelete={newsCategoryCrud.removeMutiple}
        onEdit={newsCategoryCrud.update}
        onDelete={newsCategoryCrud.remove}
        onSearch={newsCategoryCrud.search}
        loading={newsCategoryCrud.loading}
        pagination={newsCategoryCrud.pagination}
        addButtonText="Thêm danh mục"
        storageKey="news-categories"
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