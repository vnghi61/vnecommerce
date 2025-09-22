import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useEffect, useState } from "react"
import type { News } from "./NewsForm"

interface ViewDialogProps {
  news: News
  onClose: () => void
}

export function ViewDialog({ news, onClose }: ViewDialogProps) {
  const [images, setImage] = useState<string[]>([]);

  useEffect(()=>{
    setImage(news?.image?.split(",").map((img: string) => img.trim()) || [])
  }, [news.image])

  return (
    <form className="space-y-4">
       <div className="w-full">
        {images?.map((image, index) => (
          <div key={index} className="relative group">
            <img
              src={image}
              alt={`Upload ${index + 1}`}
              className="w-full h-32 object-cover rounded-lg border"
            />
          </div>
        ))}
      </div>

      <div>
        <Label htmlFor="name">Tiêu đề</Label>
        <Input
          id="name"
          value={news.name}
          disabled
          className="mt-2"
        />
      </div>
      
      <div>
        <Label htmlFor="slug">Slug</Label>
        <Input
          id="slug"
          value={news.slug}
          disabled
          className="mt-2"
        />
      </div>

      <div>
        <Label htmlFor="slug">Số lượt xem</Label>
        <Input
          id="slug"
          value={news.view}
          disabled
          className="mt-2"
        />
      </div>

      <div>
        <Label>Danh mục</Label>
        <Input value={news?.category?.name || ""} disabled className="mt-1" />
      </div>

      <div>
        <Label htmlFor="slug">Nội dung</Label>
        <Input
          id="slug"
          value={news.content}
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