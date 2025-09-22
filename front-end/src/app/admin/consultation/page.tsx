'use client'

import { DataTable, Column } from "@/components/ui/data-table"
import { Consultation } from "./ConsultationForm"
import { useCrud } from "@/hooks/useCrud"
import { formatDate } from "@/lib/helpers"

export default function CategoryPage() {
  const categoryCrud = useCrud<Consultation>({
    apiUrl: 'consultation',
  })
  
  const categoryColumns: Column<Consultation>[] = [
    { key: 'name', label: 'Tên' },
    { key: 'phone', label: 'Số điện thoại' },
    { key: 'email', label: 'Email' },
    { key: 'subject', label: 'Chủ đề' },
    { key: 'message', label: 'Nội dung' },
    { 
      key: 'created_at',
      label: 'Ngày gửi',
      render: (value) => formatDate(value)
    }
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Quản lý tư vấn</h2>
        <p className="text-muted-foreground">Danh sách và quản lý tư vấn</p>
      </div>
      <DataTable
        data={categoryCrud.data}
        columns={categoryColumns}
        onSearch={categoryCrud.search}
        loading={categoryCrud.loading}
        pagination={categoryCrud.pagination}
        storageKey="consultation"
      />
    </div>
  )
}