'use client'

import { DataTable, Column } from "@/components/ui/data-table"
import { UnitForm, Unit } from "./UnitForm"
import { useCrud } from "@/hooks/useCrud"
import { ViewDialog } from "./ViewDialog"
import { formatDate } from "@/lib/helpers"

export default function UnitPage() {
  const unitCrud = useCrud<Unit>({
    apiUrl: 'units',
  })
  
  const unitColumns: Column<Unit>[] = [
    { key: 'name', label: 'Tên đơn vị' },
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
        <h2 className="text-2xl font-bold">Quản lý đơn vị</h2>
        <p className="text-muted-foreground">Danh sách và quản lý đơn vị</p>
      </div>
      <DataTable
        data={unitCrud.data}
        columns={unitColumns}
        onView={(item) => console.log('Viewing:', item)}
        onAdd={async (item) => { await unitCrud.create(item) }}
        onBulkDelete={unitCrud.removeMutiple}
        onEdit={unitCrud.update}
        onDelete={unitCrud.remove}
        onSearch={unitCrud.search}
        loading={unitCrud.loading}
        pagination={unitCrud.pagination}
        addButtonText="Thêm đơn vị"
        storageKey="units"
        editForm={(unit, onSubmit, onClose) => (
          <UnitForm
            unit={unit}
            onSubmit={onSubmit}
            onClose={onClose}
          />
        )}
        viewDialog={(unit, onClose) => (
          <ViewDialog
            unit={unit}
            onClose={onClose}
          />
        )}
      />
    </div>
  )
}