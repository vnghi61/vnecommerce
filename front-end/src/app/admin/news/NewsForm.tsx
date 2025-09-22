'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useCrud } from '@/hooks/useCrud'
import MultiImageUpload from '@/components/MultiImageUpload'

export interface News {
  id: string
  name: string
  slug: string
  content: string
  category_id: number | null
  image: string
  view?: number
  created_at?: string
  user?: {
    id?: string | number
    name?: string
  }
  category?: {
    id: string
    name: string
  }
}

interface NewsFormProps {
  news?: News | null
  onSubmit: (data: Omit<News, 'id'>) => void
  onClose: () => void
}

export function NewsForm({ news, onSubmit, onClose }: NewsFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    category_id: '',
    content: '',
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

  const handleNameChange = (name: string) => {
    setFormData(prev => ({
      ...prev,
      name,
      slug: generateSlug(name)
    }))
  }

  const categoryCrud = useCrud({ apiUrl: 'news-categories' })

  useEffect(() => {
    categoryCrud.fetchAll()
  }, [])

  useEffect(() => {
    if (news && categoryCrud.data.length > 0) {
      setFormData({
        name: news.name,
        slug: news.slug,
        content: news.content,
        category_id: news.category_id?.toString() || '',
      })
      setImages(news.image && typeof news.image == 'string' ? news.image.split(',').filter(img => img.trim()) : [])
    }
  }, [news, categoryCrud.data])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const submitData = {
      ...formData,
      image: images.join(','),
      category_id: formData.category_id ? Number(formData.category_id) : null,
    }
    onSubmit(submitData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 h-100 overflow-auto">
      <div>
        <Label>Hình ảnh</Label>
        <MultiImageUpload
          value={images}
          onChange={setImages}
          maxImages={5}
          className="mt-2"
        />
      </div>

      <div>
        <Label htmlFor="name">Tiêu đề</Label>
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
        <Label htmlFor="content">Nội dung</Label>
        <Textarea
          id="content"
          className='mt-4'
          value={formData.content}
          onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
        />
      </div>
      
      <div className="sticky bottom-0 bg-white py-2 flex justify-end gap-2 border-t">
        <Button type="button" variant="outline" onClick={onClose}>Hủy</Button>
        <Button type="submit">{news ? 'Cập nhật' : 'Thêm mới'}</Button>
      </div>
    </form>
  )
}