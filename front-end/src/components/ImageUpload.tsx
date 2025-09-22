'use client'
import { useState, useRef, useEffect } from 'react'
import { User} from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface ImageUploadProps {
  value?: string
  onChange: (url: string) => void
  className?: string
}

export default function ImageUpload({ value, onChange, className = '' }: ImageUploadProps) {
  const [preview, setPreview] = useState<string>(value || '')
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setPreview(value || '')
  }, [value])

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn file ảnh')
      return
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File ảnh không được vượt quá 5MB')
      return
    }

    setUploading(true)

    try {
      const formData = new FormData()
      formData.append('image', file)

      const response = await fetch('http://localhost:8081/upload', {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()

      if (response.ok) {
        const imageUrl = `http://localhost:8081${result.url}`
        setPreview(imageUrl)
        onChange(imageUrl)
      } else {
        alert(result.error || 'Lỗi upload ảnh')
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('Lỗi upload ảnh')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      <div className="relative">
        <Avatar 
          onClick={() => fileInputRef.current?.click()}
          className="w-32 h-32 cursor-pointer hover:opacity-80 transition-opacity"
        >
          {preview ? (
            <AvatarImage src={preview} />
          ) : (
            <AvatarFallback className="bg-gray-100">
              <User size={40} className="text-gray-400" />
            </AvatarFallback>
          )}
        </Avatar>
        {uploading && (
          <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
            <span className="text-white text-sm">Đang tải...</span>
          </div>
        )}
      </div>
    </div>
  )
}