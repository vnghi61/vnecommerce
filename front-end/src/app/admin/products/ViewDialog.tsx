import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useEffect, useState } from "react"
import type { Product } from "./ProductForm"


interface ViewDialogProps {
  product: Product
  onClose: () => void
}

export function ViewDialog({ product, onClose }: ViewDialogProps) {
  const [images, setImage] = useState<string[]>([]);

  useEffect(()=>{
    setImage(product?.image?.split(",").map((img: string) => img.trim()) || [])
  }, [product.image])

  return (
    <div className="space-y-4 h-100 overflow-auto">
      <div className="grid grid-cols-2 gap-4">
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
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Tên sản phẩm</Label>
          <Input value={product.name} disabled className="mt-1" />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Giá</Label>
          <Input value={`${product.purchase_price.toLocaleString()}₫`} disabled className="mt-1" />
        </div>
        <div>
          <Label>Danh mục</Label>
          <Input value={`${product.sales_price.toLocaleString()}₫`} disabled className="mt-1" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Danh mục</Label>
          <Input value={product?.category?.name} disabled className="mt-1" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Thương hiệu</Label>
          <Input value={product?.brand?.name} disabled className="mt-1" />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Số lượng tồn kho</Label>
          <Input value={(product.quantity ?? 0).toString()} disabled className="mt-1" />
        </div>
        <div>
          <Label>Danh mục</Label>
          <Input value={product?.unit?.name} disabled className="mt-1" />
        </div>
      </div>
      
      <div>
        <Label>Mô tả</Label>
        <Textarea value={product.description} disabled className="mt-1 min-h-[100px]" />
      </div>
      
      <div className="sticky bottom-0 bg-white py-2 flex justify-end gap-2 border-t">
        <Button type="button" variant="outline" onClick={onClose}>
          Đóng
        </Button>
      </div>
    </div>
  )
}