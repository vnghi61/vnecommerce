'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useCrud } from '@/hooks/useCrud'
import { Switch } from '@/components/ui/switch'
import { Barcode } from 'lucide-react'
import MultiImageUpload from '@/components/MultiImageUpload'

export interface Product {
  id: string
  name: string
  image: string
  slug: string
  purchase_price: number
  sales_price: number
  item_code: string
  description: string
  category_id: number | null
  unit_id: number | null
  brand_id: number | null
  stock?: number
  quantity?: number
  display?: boolean
  created_at?: string
  category?: {
    id: string
    name: string
  }
  brand?: {
    id: string
    name: string
  }
  unit?: {
    id: string
    name: string
  }
}

interface ProductFormProps {
  product?: Product | null
  onSubmit: (data: Omit<Product, 'id'>) => void
  onClose: () => void
}

export function ProductForm({ product, onSubmit, onClose }: ProductFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    quantity: 0,
    item_code: '',
    category_id: '',
    brand_id: '',
    unit_id: '',
    display: true,
    purchase_price: 0,
    sales_price: 0,
    image: '',
    description: '',
  })
  const [images, setImages] = useState<string[]>([])

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .trim()
  }

  const generateItemCode = () => {
    setFormData(prev => ({
      ...prev,
      item_code: Math.floor(100000 + Math.random() * 900000).toString()
    }))
  }

  const handleNameChange = (name: string) => {
    setFormData(prev => ({
      ...prev,
      name,
      slug: generateSlug(name)
    }))
  }

  const categoryCrud = useCrud({ apiUrl: 'categories' })
  const unitCrud = useCrud({ apiUrl: 'units' })

  useEffect(() => {
    categoryCrud.fetchAll()
    unitCrud.fetchAll()
  }, [])

  useEffect(() => {
    if (product && categoryCrud.data.length > 0 && unitCrud.data.length > 0) {
      setFormData({
        name: product.name,
        slug: product.slug,
        purchase_price: product.purchase_price,
        sales_price: product.sales_price,
        description: product.description,
        category_id: product.category_id?.toString() || '',
        brand_id: product.brand_id?.toString() || '',
        unit_id: product.unit_id?.toString() || '',
        quantity: product.quantity,
        image: product.image || '',
        item_code: product.item_code,
        display: product.display ?? true
      })
      setImages(product.image && typeof product.image === 'string' ? product.image.split(',').filter(img => img.trim()) : [])
    }
  }, [product, categoryCrud.data, unitCrud.data])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const submitData = {
      ...formData,
      category_id: formData.category_id ? Number(formData.category_id) : null,
      image: images.join(','),
      brand_id: formData.brand_id ? Number(formData.brand_id) : null,
      unit_id: formData.unit_id ? Number(formData.unit_id) : null,
      item_code: formData.item_code ? String(formData.item_code) : null
    }
    onSubmit(submitData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 h-100 overflow-auto">
      <div>
        <Label>Hình ảnh sản phẩm</Label>
        <MultiImageUpload
          value={images}
          onChange={setImages}
          maxImages={5}
          className="mt-2"
        />
      </div>

      <div>
        <Label htmlFor="name">Tên sản phẩm</Label>
        <Input
          id="name"
          className='mt-4'
          value={formData.name}
          onChange={(e) => {
            setFormData((prev) => ({ ...prev, name: e.target.value }))
            handleNameChange(e.target.value)
          }}
          required
        />
      </div>
      <div>
        <Label htmlFor="slug">Slug</Label>
        <Input
          id="slug"
          className='mt-4'
          value={formData.slug}
          onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
          required
        />
      </div>
      <div className='flex flex-row gap-4'>
        <div className='flex-1'>
          <Label htmlFor="purchase_price">Giá nhập</Label>
          <Input
            id="purchase_price"
            type="number"
            className='mt-4'
            value={formData.purchase_price}
            onChange={(e) => setFormData(prev => ({ ...prev, purchase_price: Number(e.target.value) }))}
            required
          />
        </div>

        <div className='flex-1'>
          <Label htmlFor="sales_price">Giá bán</Label>
          <Input
            id="sale_price"
            type="number"
            className='mt-4'
            value={formData.sales_price}
            onChange={(e) => setFormData(prev => ({ ...prev, sales_price: Number(e.target.value) }))}
            required
          />
        </div>
      </div>
      
      <div>
        <Label htmlFor="category_id">Danh mục</Label>
        <Select value={formData.category_id} onValueChange={(value) => setFormData(prev => ({ ...prev, category_id: value }))}>
          <SelectTrigger className="mt-2 w-full">
            <SelectValue placeholder="Chọn danh mục" />
          </SelectTrigger>
          <SelectContent>
            {categoryCrud.data.map((category: any) => (
              <SelectItem key={category.id} value={category.id.toString()}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="brand_id">Thương hiệu</Label>
        <Select value={formData.brand_id} onValueChange={(value) => setFormData(prev => ({ ...prev, brand_id: value }))}>
          <SelectTrigger className="mt-2 w-full">
            <SelectValue placeholder="Chọn thương hiệu" />
          </SelectTrigger>
          <SelectContent>
            {unitCrud.data.map((unit: any) => (
              <SelectItem key={unit.id} value={unit.id.toString()}>
                {unit.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-row gap-4">
        <div className="flex-1">
          <Label htmlFor="quantity">Số lượng</Label>
          <Input
            id="quantity"
            type="number"
            value={formData.quantity}
            onChange={(e) => setFormData(prev => ({ ...prev, quantity: Number(e.target.value) }))}
            required
            className="mt-2 w-full"
          />
        </div>

        <div className="flex-1">
          <Label htmlFor="unit">Đơn vị</Label>
          <Select
            value={formData.unit_id}
            onValueChange={(value) => setFormData(prev => ({ ...prev, unit_id: value }))}
          >
            <SelectTrigger className="mt-2 w-full">
              <SelectValue placeholder="Chọn đơn vị" />
            </SelectTrigger>
            <SelectContent>
              {unitCrud.data.map((unit: any) => (
                <SelectItem key={unit.id} value={unit.id.toString()}>
                  {unit.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
          <Label htmlFor="stock">Mã sản phẩm</Label>
          <div className="flex w-full items-center gap-2">
            <Input
              id="item_code"
              type="text"
              value={formData.item_code}
              onChange={(e) => setFormData(prev => ({ ...prev, item_code: String(e.target.value) }))}
              required
              className="mt-2 w-full"
            />
            <Button type="button" onClick={generateItemCode} variant="outline" className='mt-2'>
              <Barcode/>
            </Button>
        </div>

        <div  className='mt-4'>
          <Label htmlFor="unit">Hiển thị</Label>
          <Switch 
          className='mt-4'
            checked={formData.display} 
            onCheckedChange={(checked) => {
              formData.display = checked
            }}
        />
        </div>
      </div>
      
      <div>
        <Label htmlFor="description">Mô tả</Label>
        <Textarea
          id="description"
          className='mt-4'
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
        />
      </div>
      
      <div className="sticky bottom-0 bg-white py-2 flex justify-end gap-2 border-t">
        <Button type="button" variant="outline" onClick={onClose}>Hủy</Button>
        <Button type="submit">{product ? 'Cập nhật' : 'Thêm mới'}</Button>
      </div>
    </form>
  )
}