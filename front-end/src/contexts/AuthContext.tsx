'use client'
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface User {
  id: string
  name: string
  email: string
  phone: string
  avatar?: string
  isAdmin?: string | number | boolean
  username?: string
  is_admin?: string | number | boolean
}

interface LoginResponse {
  user: User
  token: string
}

interface AuthContextType {
  user: User | null | undefined
  isLoggedIn: boolean
  isAdmin: boolean
  loading: boolean
  login: (userData: any) => void
  logout: () => void
  updateUser: (userData: Partial<User>) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedUser = localStorage.getItem('auth_user')
    if (savedUser != undefined) {
      setUser(JSON.parse(savedUser))
    } else {
      setUser(null)
    }
    setLoading(false)
  }, [])

  const login = (userData: any) => {
    if (userData?.user) {
      userData.user.isAdmin = userData.user.is_admin ?? false
      setUser(userData.user)
      localStorage.setItem('auth_user', JSON.stringify(userData.user))
      localStorage.setItem('auth_token', userData.token)
    } else {
      setUser(userData)
      localStorage.setItem('auth_user', JSON.stringify(userData))
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('auth_user')
    localStorage.removeItem('auth_token')

  }

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData }
      setUser(updatedUser)
      localStorage.setItem('auth_user', JSON.stringify(updatedUser))
      
    }
  }

  return (
    <AuthContext.Provider value={{
      user,
      isLoggedIn: !!user,
      isAdmin: !!user && (user.isAdmin == 1 || user.isAdmin == '1' || user.isAdmin == true),
      loading,
      login,
      logout,
      updateUser
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}