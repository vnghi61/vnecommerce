'use client'
import { useState, useRef, useEffect } from 'react'
import { Plus, X } from 'lucide-react'

interface MultiImageUploadProps {
  value?: string[]
  onChange: (urls: string[]) => void
  maxImages?: number
  className?: string
}

export default function MultiImageUpload({ 
  value = [], 
  onChange, 
  maxImages = 5, 
  className = '' 
}: MultiImageUploadProps) {
  const [images, setImages] = useState<string[]>(value)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setImages(value)
  }, [value])

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return

    if (images.length + files.length > maxImages) {
      alert(`Chỉ được upload tối đa ${maxImages} ảnh`)
      return
    }

    setUploading(true)
    const newImages: string[] = []

    try {
      for (const file of files) {
        if (!file.type.startsWith('image/')) {
          alert('Vui lòng chỉ chọn file ảnh')
          continue
        }

        if (file.size > 5 * 1024 * 1024) {
          alert('File ảnh không được vượt quá 5MB')
          continue
        }

        const formData = new FormData()
        formData.append('image', file)

        const response = await fetch('http://localhost:8081/upload', {
          method: 'POST',
          body: formData,
        })

        const result = await response.json()

        if (response.ok) {
          const imageUrl = `http://localhost:8081${result.url}`
          newImages.push(imageUrl)
        }
      }

      const updatedImages = [...images, ...newImages]
      setImages(updatedImages)
      onChange(updatedImages)
    } catch (error) {
      console.error('Upload error:', error)
      alert('Lỗi upload ảnh')
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const removeImage = (index: number) => {
    const updatedImages = images.filter((_, i) => i !== index)
    setImages(updatedImages)
    onChange(updatedImages)
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />

      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-4 p-2">
        {images?.map((image, index) => (
          <div key={index} className="relative group">
            <img
              src={image}
              alt={`Upload ${index + 1}`}
              className="w-full h-32 object-cover rounded-lg border"
            />
            <button
              type="button"
              onClick={() => removeImage(index)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}

        {images.length < maxImages && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center hover:border-blue-500 transition-colors"
          >
            <Plus className="w-8 h-8 text-gray-400 mb-2" />
            <span className="text-sm text-gray-500">
              {uploading ? 'Đang tải...' : 'Thêm ảnh'}
            </span>
          </button>
        )}
      </div>

      <p className="text-sm text-gray-500">
        {images.length}/{maxImages} ảnh
      </p>
    </div>
  )
}