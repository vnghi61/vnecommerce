import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface Brand {
  id: string
  name: string
  slug: string
}

interface ViewDialogProps {
  brand: Brand
  onClose: () => void
}

export function ViewDialog({ brand, onClose }: ViewDialogProps) {
  return (
    <form className="space-y-4">
      <div>
        <Label htmlFor="name">Tên thương hiệu</Label>
        <Input
          id="name"
          value={brand.name}
          disabled
          className="mt-2"
        />
      </div>
      
      <div>
        <Label htmlFor="slug">Slug</Label>
        <Input
          id="slug"
          value={brand.slug}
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