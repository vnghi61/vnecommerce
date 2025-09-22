'use client'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import ImageUpload from '@/components/ImageUpload'
import { userApi } from '@/lib/api'

export default function ProfilePage() {
  const { user, isLoggedIn, loading, logout, updateUser } = useAuth()
  const router = useRouter()
  const [newPassword, setNewPassword] = useState('')
  const [avatar, setAvatar] = useState('')

  useEffect(() => {
    if (!loading) {
      if (!isLoggedIn) {
        router.push('/login')
      } else if (user) {
        setAvatar(user.avatar || '')
      }
    }
  }, [loading, isLoggedIn, router, user])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang tải...</p>
        </div>
      </div>
    )
  }

  if (!isLoggedIn || !user) {
    return null
  }

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  const handleUpdate = async () => {
    const updates: any = {}
    if (avatar !== (user?.avatar || '')) updates.avatar = avatar
    if (newPassword) updates.password = newPassword
    
    const result = await userApi.updateUser(user.id, updates)
    if (result.error) {
      alert('Cập nhật fail!')

    } else {
      updateUser(updates)

      setNewPassword('')
      alert('Cập nhật thành công!')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Thông tin cá nhân</h1>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Avatar</label>
                <ImageUpload
                  value={avatar}
                  onChange={setAvatar}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Tên người dùng</label>
                <div className="mt-1 text-lg text-gray-900">{user?.name}</div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <div className="mt-1 text-lg text-gray-900">{user?.email}</div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Số điện thoại</label>
                <div className="mt-1 text-lg text-gray-900">{user?.phone}</div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Mật khẩu mới</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Nhập mật khẩu mới"
                />
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-gray-200 flex space-x-4">
              <button
                onClick={handleUpdate}
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                Cập nhật
              </button>
              <button
                onClick={handleLogout}
                className="bg-red-600 text-white px-6 py-2 rounded-md hover:bg-red-700 transition-colors"
              >
                Đăng xuất
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}