import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export interface Category {
  id: string
  name: string
  slug: string,
  created_at?: string
}

interface CategoryFormProps {
  category?: Category | null
  onSubmit: (data: Omit<Category, 'id'>) => void
  onClose: () => void
}

export function CategoryForm({ category, onSubmit, onClose }: CategoryFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    slug: ''
  })

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name,
        slug: category.slug
      })
    }
  }, [category])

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Tên danh mục</Label>
        <Input
          id="name"
          className='mt-4'
          value={formData.name}
          onChange={(e) => handleNameChange(e.target.value)}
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
      
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Hủy
        </Button>
        <Button type="submit">
          {category ? 'Cập nhật' : 'Thêm mới'}
        </Button>
      </div>
    </form>
  )
}