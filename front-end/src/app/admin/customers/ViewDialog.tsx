import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface User {
  id: string
  name: string
  phone: string
  email: string
}

interface ViewDialogProps {
  user: User
  onClose: () => void
}

export function ViewDialog({ user, onClose }: ViewDialogProps) {
  return (
    <form className="space-y-4">
      <div>
        <Label htmlFor="name">Tên người dùng</Label>
        <Input
          id="name"
          value={user.name}
          disabled
          className="mt-2"
        />
      </div>
      
      <div>
        <Label htmlFor="slug">Số điện thoại</Label>
        <Input
          id="slug"
          value={user.phone}
          disabled
          className="mt-2"
        />
      </div>

      <div>
        <Label htmlFor="slug">Email</Label>
        <Input
          id="slug"
          value={user.email}
          disabled
          className="mt-2"
        />
      </div>
      
      <div className="flex justify-end">
        <Button type="button" variant="outline" onClick={onClose}>
          Đóng
        </Button>
      </div>
    </form>
  )
}