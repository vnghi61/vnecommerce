import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export interface User {
  id: string
  name: string
  email: string
  phone: string
  created_at: Date
}

interface UserFormProps {
  user?: User | null
  onSubmit: (data: Omit<User, 'id'>) => void
  onClose: () => void
}

export function UserForm({ user, onSubmit, onClose }: UserFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    created_at: ''
  })

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
        phone: user.phone,
        created_at: new Date(user.created_at).toISOString()
      })
    }
  }, [user])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      created_at: new Date(formData.created_at)
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Tên</Label>
        <Input
          type='text'
          id="name"
          value={formData.name}
          onChange={(e) => setFormData(prev => ({ ...prev, name: String(e.target.value) }))}
          required
        />
      </div>

      <div className="flex flex-row gap-4">
        <div className="flex-1">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData(prev => ({ ...prev, email: String(e.target.value) }))}
            required
            className="mt-2 w-full"
          />
        </div>

        <div className="flex-1">
          <Label htmlFor="phone">Số điện thoại</Label>
          <Input
            id="phone"
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData(prev => ({ ...prev, phone: String(e.target.value) }))}
            required
            className="mt-2 w-full"
          />
        </div>
      </div>
      
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Hủy
        </Button>
        <Button type="submit">
          {user ? 'Cập nhật' : 'Thêm mới'}
        </Button>
      </div>
    </form>
  )
}