import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface Category {
  id: string
  name: string
  slug: string
}

interface ViewDialogProps {
  category: Category
  onClose: () => void
}

export function ViewDialog({ category, onClose }: ViewDialogProps) {
  return (
    <form className="space-y-4">
      <div>
        <Label htmlFor="name">Tên danh mục</Label>
        <Input
          id="name"
          value={category.name}
          disabled
          className="mt-2"
        />
      </div>
      
      <div>
        <Label htmlFor="slug">Slug</Label>
        <Input
          id="slug"
          value={category.slug}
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