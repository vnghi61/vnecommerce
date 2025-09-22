'use client'

import { useState, useEffect } from 'react'

export interface CrudHookOptions<T> {
  apiUrl: string
  initialData?: T[]
}

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081').trim()

interface ApiResponse<T = any> {
  data?: T
  message?: string
  error?: string
}

class ApiClient {
  private baseURL: string

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`
  
    // Nếu có body thì mới set Content-Type
    const hasBody = options.body !== undefined

    // Token
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null
  
    const config: RequestInit = {
      ...options,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    }
  
    try {
      const response = await fetch(url, config)
  
      // Nếu response không có body (ví dụ 204 No Content), tránh parse lỗi
      let data: any = null
      try {
        data = await response.json()
      } catch (_) {}
  
      if (!response.ok) {
        return { error: data?.error || 'Request failed' }
      }
  
      return { data, message: data?.error }
    } catch (error) {
      return { error: 'Network error' }
    }
  }
  
  async get<T = any>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' })
  }

  async post<T = any>(endpoint: string, data: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async put<T = any>(endpoint: string, data: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async delete<T = any>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, data !== undefined
      ? {
          method: 'DELETE',
          body: JSON.stringify(data),
        }
      : {
          method: 'DELETE',
        }
    )
  }

}

const axios = new ApiClient()

export function useCrud<T extends { id: string | number }>(options: CrudHookOptions<T>) {
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10 })

  const fetchData = async (query = '', page = 1, limit = 10) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(query && { search: query })
      })
      const response = await axios.get(`/${options.apiUrl}?${params}`)
      if (response.error) {
        throw new Error(response.error)
      }
      const result = response.data
      setData(result.data || result)
      setPagination({
        total: result.total || result.length || 0,
        page: result.page || page,
        limit: result.limit || limit
      })
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      setData(options.initialData || [])
    } finally {
      setLoading(false)
    }
  }

  const fetchAll = async (query = '', page = 1, limit = 100) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(query && { search: query })
      })
      const response = await axios.get(`/${options.apiUrl}?${params}`)
      if (response.error) {
        throw new Error(response.error)
      }
      const result = response.data
      setData(result.data || result)
      setPagination({
        total: result.total || result.length || 0,
        page: result.page || page,
        limit: result.limit || limit
      })
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      setData(options.initialData || [])
    } finally {
      setLoading(false)
    }
  }

  const view = (item: any) => {
    try {
      setData([item])
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      setData(options.initialData || [])
    } finally {
      setLoading(false)
    }
  }

  const create = async (item: Omit<T, 'id'>) => {
    setLoading(true)
    try {
      const response = await axios.post(`/${options.apiUrl}`, item)
      if (response.error) {
        throw new Error(response.error)
      }
      const createdItem = response.data as T
      setData(prev => [createdItem, ...prev])
      setError(null)
      return createdItem
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      throw err
    } finally {
      setLoading(false)
    }
  }

  const update = async (id: string | number, item: Partial<T>) => {
    setLoading(true)
    try {
      const response = await axios.put(`/${options.apiUrl}/${id}`, item)
      if (response.error) {
        throw new Error(response.error)
      }
      const updatedItem = response.data as T
      setData(prev => prev.map(d => d.id === id ? updatedItem : d))
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      throw err
    } finally {
      setLoading(false)
    }
  }

  const remove = async (id: string | number) => {
    setLoading(true)
    try {
      const response = await axios.delete(`/${options.apiUrl}/${id}`)
      if (response.error) {
        throw new Error(response.error)
      }
      setData(prev => prev.filter(d => d.id !== id))
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      throw err
    } finally {
      setLoading(false)
    }
  }

  const removeMutiple = async (ids: (string | number)[]) => {
    setLoading(true)
    try {
      await Promise.all(ids.map(id => remove(id)))
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      throw err
    } finally {
      setLoading(false)
    }
  }

  return {
    data,
    loading,
    error,
    pagination,
    fetchData,
    fetchAll,
    search: fetchData,
    view,
    create,
    update,
    remove,
    removeMutiple,
    setData
  }
}