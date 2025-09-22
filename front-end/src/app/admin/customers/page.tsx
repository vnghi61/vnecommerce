'use client'

import { DataTable, Column } from "@/components/ui/data-table"
import { UserForm, User } from "./UserForm"
import { ViewDialog } from "./ViewDialog"
import { useCrud } from "@/hooks/useCrud"
import { formatDate } from "@/lib/helpers"

export default function CategoryPage() {
  const UserCrud = useCrud<User>({
    apiUrl: 'users',
  })
  
  const categoryColumns: Column<User>[] = [
    { key: 'name', label: 'Tên' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Số điện thoại' },
    { 
      key: 'created_at',
      label: 'Ngày tạo',
      render: (value) => formatDate(value)
    }

  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Quản lý người dùng</h2>
        <p className="text-muted-foreground">Danh sách và quản lý người dùng</p>
      </div>
      <DataTable
        data={UserCrud.data}
        columns={categoryColumns}
        onView={(item) => console.log('Viewing:', item)}
        onAdd={async (item) => { await UserCrud.create(item) }}
        onBulkDelete={UserCrud.removeMutiple}
        onEdit={UserCrud.update}
        onDelete={UserCrud.remove}
        onSearch={UserCrud.search}
        loading={UserCrud.loading}
        pagination={UserCrud.pagination}
        addButtonText="Thêm người dùng"
        storageKey="customers"
        editForm={(user, onSubmit, onClose) => (
          <UserForm
            user={user}
            onSubmit={onSubmit}
            onClose={onClose}
          />
        )}
        viewDialog={(user, onClose) => (
          <ViewDialog
            user={user}
            onClose={onClose}
          />
        )}
      />
    </div>
  )
}