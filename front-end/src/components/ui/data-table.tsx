'use client'

import React, { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Plus, Edit, Trash2, Search, Eye, ChevronLeft, ChevronRight, Loader2, Settings } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination"

export interface Column<T> {
  key: keyof T
  label: string
  render?: (value: any, item: T) => React.ReactNode
}

export interface DataTableProps<T extends { id: string | number }> {
  data: T[]
  columns: Column<T>[]
  onAdd?: (item: Omit<T, 'id'>) => Promise<void>
  onEdit?: (id: string | number, item: Partial<T>) => Promise<void>
  onDelete?: (id: string | number) => Promise<void>
  onBulkDelete?: (ids: (string | number)[]) => Promise<void>
  onView?: (item: T) => void
  onSearch?: (query: string, page: number, limit: number) => Promise<void>
  loading?: boolean
  searchable?: boolean
  addButtonText?: string
  editForm?: (item: T | null, onSubmit: (data: any) => void, onClose: () => void) => React.ReactNode
  viewDialog?: (item: T, onClose: () => void) => React.ReactNode
  viewTemplate?: 'dialog' | 'drawer'
  storageKey?: string
  pagination?: {
    total: number
    page: number
    limit: number
  }
}

export function DataTable<T extends { id: string | number }>({
  data,
  columns,
  onAdd,
  onEdit,
  onDelete,
  onBulkDelete,
  onView,
  onSearch,
  loading = false,
  searchable = true,
  addButtonText = "Thêm mới",
  editForm,
  viewDialog,
  viewTemplate = 'dialog',
  storageKey,
  pagination
}: DataTableProps<T>) {
  const [search, setSearch] = useState('')
  const [editingItem, setEditingItem] = useState<T | null>(null)
  const [viewingItem, setViewingItem] = useState<T | null>(null)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(pagination?.limit || 10)
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [selectedItems, setSelectedItems] = useState<Set<string | number>>(new Set())
  const [deleteItem, setDeleteItem] = useState<T | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [visibleColumns, setVisibleColumns] = useState<Set<keyof T>>(() => {
    if (storageKey && typeof window !== 'undefined') {
      const saved = localStorage.getItem(`table-columns-${storageKey}`)
      if (saved) {
        try {
          const savedColumns = JSON.parse(saved)
          return new Set(savedColumns)
        } catch {
          return new Set(columns.map(col => col.key))
        }
      }
    }
    return new Set(columns.map(col => col.key))
  })

  useEffect(() => {
    if (onSearch) {
      setIsSearching(true)
      if (searchTimeout) clearTimeout(searchTimeout)
      const timeout = setTimeout(async () => {
        await onSearch(search, currentPage, pagination?.limit || 10)
        setIsSearching(false)
      }, search ? 500 : 0)
      setSearchTimeout(timeout)
    } else {
      setIsSearching(false)
    }
    return () => {
      if (searchTimeout) clearTimeout(searchTimeout)
    }
  }, [search, currentPage])

  const handlePageChange = async (page: number) => {
    setCurrentPage(page)
    if (onSearch) {
      await onSearch(search, page, pageSize)
    }
  }

  const handlePageSizeChange = async (newPageSize: string) => {
    const size = parseInt(newPageSize)
    setPageSize(size)
    setCurrentPage(1)
    if (onSearch) {
      await onSearch(search, 1, size)
    }
  }

  const handleAdd = async (formData: any) => {
    if (onAdd) {
      await onAdd(formData)
      setIsAddDialogOpen(false)
    }
  }

  const handleEdit = async (formData: any) => {
    if (onEdit && editingItem) {
      await onEdit(editingItem.id, formData)
      setIsEditDialogOpen(false)
      setEditingItem(null)
    }
  }

  const handleDelete = async () => {
    if (onDelete && deleteItem) {
      await onDelete(deleteItem.id)
      setIsDeleteDialogOpen(false)
      setDeleteItem(null)
    }
  }

  const [isBulkDeleteDialogOpen, setIsBulkDeleteDialogOpen] = useState(false)

  const handleBulkDelete = async () => {
    if (onBulkDelete && selectedItems.size > 0) {
      await onBulkDelete(Array.from(selectedItems))
      setSelectedItems(new Set())
      setIsBulkDeleteDialogOpen(false)
    }
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedItems(new Set(data.map(item => item.id)))
    } else {
      setSelectedItems(new Set())
    }
  }

  const handleSelectItem = (id: string | number, checked: boolean) => {
    const newSelected = new Set(selectedItems)
    if (checked) {
      newSelected.add(id)
    } else {
      newSelected.delete(id)
    }
    setSelectedItems(newSelected)
  }

  const toggleColumnVisibility = (columnKey: keyof T, visible: boolean) => {
    const newVisibleColumns = new Set(visibleColumns)
    if (visible) {
      newVisibleColumns.add(columnKey)
    } else {
      newVisibleColumns.delete(columnKey)
    }
    setVisibleColumns(newVisibleColumns)
    
    if (storageKey && typeof window !== 'undefined') {
      localStorage.setItem(`table-columns-${storageKey}`, JSON.stringify(Array.from(newVisibleColumns)))
    }
  }

  const filteredColumns = columns.filter(column => visibleColumns.has(column.key))

  useEffect(() => {
    if (storageKey && typeof window !== 'undefined') {
      const saved = localStorage.getItem(`table-columns-${storageKey}`)
      if (saved) {
        try {
          const savedColumns = JSON.parse(saved)
          setVisibleColumns(new Set(savedColumns))
        } catch {
          // Nếu lỗi parse thì giữ nguyên state hiện tại
        }
      } else {
        // Nếu chưa có trong localStorage thì khởi tạo với tất cả cột
        const allColumns = columns.map(col => col.key)
        localStorage.setItem(`table-columns-${storageKey}`, JSON.stringify(allColumns))
      }
    }
  }, [storageKey, columns])

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 w-full sm:w-auto">
          {searchable && (
            <div className="relative w-full sm:w-64">
              {isSearching ? (
                <Loader2 className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground animate-spin" />
              ) : (
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              )}
              <Input
                placeholder="Tìm kiếm..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setCurrentPage(1)
                }}
                className="pl-8"
                disabled={loading}
              />
            </div>
          )}
                    {onAdd && (
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full sm:w-auto">
                  <Plus className="h-4 w-4" />
                  {addButtonText}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Thêm mới</DialogTitle>
                </DialogHeader>
                {editForm && editForm(null, handleAdd, () => setIsAddDialogOpen(false))}
              </DialogContent>
            </Dialog>
          )}

          {onBulkDelete && selectedItems.size > 0 && (
            <Button
              variant="destructive"
              size="sm"
              onClick={() => setIsBulkDeleteDialogOpen(true)}
              className="w-full sm:w-auto"
            >
              <Trash2 className="h-4 w-4" />
              <span className="sm:inline">Xóa {selectedItems.size} mục</span>
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="icon" className="h-9 w-9">
                <Settings className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-56" align="end">
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Hiển thị cột</h4>
                <div className="space-y-2">
                  {columns.map((column) => (
                    <div key={String(column.key)} className="flex items-center space-x-2">
                      <Checkbox
                        id={String(column.key)}
                        checked={visibleColumns.has(column.key)}
                        onCheckedChange={(checked) => 
                          toggleColumnVisibility(column.key, checked as boolean)
                        }
                      />
                      <label
                        htmlFor={String(column.key)}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {column.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="border rounded-md overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {onBulkDelete && (
                <TableHead className="w-12">
                  <Checkbox
                    checked={data.length > 0 && selectedItems.size === data.length}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
              )}
              {filteredColumns.map((column) => (
                <TableHead key={String(column.key)} className="whitespace-nowrap">{column.label}</TableHead>
              ))}
              {(onView || onEdit || onDelete) && <TableHead className="w-24 whitespace-nowrap">Thao tác</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={(onBulkDelete ? 1 : 0) + filteredColumns.length + (onView || onEdit || onDelete ? 1 : 0)} className="text-center py-8">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Đang tải...
                  </div>
                </TableCell>
              </TableRow>
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={(onBulkDelete ? 1 : 0) + filteredColumns.length + (onView || onEdit || onDelete ? 1 : 0)} className="text-center py-8">
                  Không có dữ liệu
                </TableCell>
              </TableRow>
            ) : (
              data.map((item) => (
                <TableRow key={item.id}>
                  {onBulkDelete && (
                    <TableCell>
                      <Checkbox
                        checked={selectedItems.has(item.id)}
                        onCheckedChange={(checked) => handleSelectItem(item.id, checked as boolean)}
                      />
                    </TableCell>
                  )}
                  {filteredColumns.map((column) => (
                    <TableCell key={String(column.key)} className="whitespace-nowrap">
                      {column.render
                        ? column.render(item[column.key], item)
                        : String(item[column.key])
                      }
                    </TableCell>
                  ))}
                  {(onView || onEdit || onDelete) && (
                    <TableCell>
                      <div className="flex gap-2">
                        {onView && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    setViewingItem(item)
                                    setIsViewDialogOpen(true)
                                    onView(item)
                                  }}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Xem chi tiết</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}

                        {onEdit && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    setEditingItem(item)
                                    setIsEditDialogOpen(true)
                                  }}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Chỉnh sửa</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}

                        {onDelete && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="destructive"
                                  size="icon"
                                  onClick={() => {
                                    setDeleteItem(item)
                                    setIsDeleteDialogOpen(true)
                                  }}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Xoá</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </div>
                    </TableCell>

                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {pagination && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-row items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4">
              <div className="text-sm text-muted-foreground">
                Hiển thị {((currentPage - 1) * pageSize) + 1} - {Math.min(currentPage * pageSize, pagination.total)} trong tổng số {pagination.total} kết quả
              </div>
              <div className="text-sm text-muted-foreground">
                ({data.length} bản ghi trên trang này)
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm whitespace-nowrap">Hiển thị:</span>
              <Select value={pageSize.toString()} onValueChange={handlePageSizeChange} disabled={loading}>
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious 
                  onClick={() => handlePageChange(currentPage - 1)}
                  className={currentPage <= 1 || loading ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
              {Array.from({ length: Math.ceil(pagination.total / pageSize) }, (_, i) => i + 1)
                .filter(page => {
                  const totalPages = Math.ceil(pagination.total / pageSize)
                  if (totalPages <= 7) return true
                  if (page === 1 || page === totalPages) return true
                  if (Math.abs(page - currentPage) <= 1) return true
                  return false
                })
                .map((page, index, array) => {
                  const prevPage = array[index - 1]
                  const showEllipsis = prevPage && page - prevPage > 1
                  return (
                    <React.Fragment key={page}>
                      {showEllipsis && (
                        <PaginationItem>
                          <PaginationEllipsis />
                        </PaginationItem>
                      )}
                      <PaginationItem>
                        <PaginationLink
                          onClick={() => handlePageChange(page)}
                          isActive={page === currentPage}
                          className="cursor-pointer"
                        >
                          {page}
                        </PaginationLink>
                      </PaginationItem>
                    </React.Fragment>
                  )
                })}
              <PaginationItem>
                <PaginationNext 
                  onClick={() => handlePageChange(currentPage + 1)}
                  className={currentPage >= Math.ceil(pagination.total / pageSize) || loading ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {onEdit && editForm && (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Chỉnh sửa</DialogTitle>
            </DialogHeader>
            {editForm(editingItem, handleEdit, () => {
              setIsEditDialogOpen(false)
              setEditingItem(null)
            })}
          </DialogContent>
        </Dialog>
      )}

      {onView && viewDialog && viewTemplate === 'dialog' && (
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Xem chi tiết</DialogTitle>
            </DialogHeader>
            {viewingItem && viewDialog(viewingItem, () => {
              setIsViewDialogOpen(false)
              setViewingItem(null)
            })}
          </DialogContent>
        </Dialog>
      )}

      {onView && viewDialog && viewTemplate === 'drawer' && (
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Xem chi tiết</DialogTitle>
            </DialogHeader>
            {viewingItem && viewDialog(viewingItem, () => {
              setIsViewDialogOpen(false)
              setViewingItem(null)
            })}
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa mục này không? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Delete Confirmation Dialog */}
      <AlertDialog open={isBulkDeleteDialogOpen} onOpenChange={setIsBulkDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa nhiều mục</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa {selectedItems.size} mục đã chọn không? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={handleBulkDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Xóa tất cả
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}