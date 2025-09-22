const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081').trim()

interface ApiResponse<T = any> {
  data?: T
  message?: string
  error?: string
}

interface PaginationOptions {
  page?: number
  limit?: number
  search?: string
  category?: string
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

    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null
    
    const config: RequestInit = {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    }

    try {
      const response = await fetch(url, config)
      const data = await response.json()
      
      if (!response.ok) {
        return { error: data.error || 'Request failed' }
      }
      
      return { data, message: data.error }
    } catch (error) {
      return { error: 'Network error' }
    }
  }

  async get<T = any>(endpoint: string, params?: PaginationOptions): Promise<ApiResponse<T>> {
    let url = endpoint
    if (params) {
      const searchParams = new URLSearchParams()
      if (params.page) searchParams.append('page', params.page.toString())
      if (params.category) searchParams.append('page', params.category.toString())
      if (params.limit) searchParams.append('limit', params.limit.toString())
      if (params.search) searchParams.append('search', params.search)
      const queryString = searchParams.toString()
      if (queryString) url += `?${queryString}`
    }
    return this.request<T>(url, { method: 'GET' })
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

  async delete<T = any>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' })
  }
}

export const api = new ApiClient()

// Auth API methods
export const authApi = {
  register: (userData: { name: string; email: string; password: string }) =>
    api.post('/register', userData),
  
  login: (credentials: { email: string; password: string }) =>
    api.post('/login', credentials),
}

// User API methods
export const userApi = {
  getUsers: (options?: PaginationOptions) => api.get('/users', options),
  getUser: (id: string) => api.get(`/profile/${id}`),
  updateUser: (id: string, userData: any) => api.put(`/users/${id}`, userData),
  deleteUser: (id: string) => api.delete(`/users/${id}`),
}

export const categoryApi = {
  getCategory: (options?: PaginationOptions) => api.get('/categories', options),
}

export const productApi = {
  getProduct: (options?: PaginationOptions) => api.get('/products', options),
  getProductById: async (id: string) => {
    const result = await api.get<any>(`/products/${id}`)
    return { ...result, data: result.data?.data }
  },
}

export const newsApi = {
  getNews: (options?: PaginationOptions) => api.get('/news', options),
  getNewsById: async (id: string) => {
    const result = await api.get<any>(`/news/${id}`)
    return { ...result, data: result.data?.data }
  },
}

export const cartApi = {
  getCart: async (options?: PaginationOptions) => {
    const result = await api.get<any>('/cart', options)
    return { ...result, data: result.data?.data }
  },
  updateItemCart: (idCart: number | string, idCartItem: number | string, quantity: number) =>
    api.post(`/update-item-cart/${idCart}/${idCartItem}`, { quantity: quantity }),
  addItemCart: (dataItem: any) => api.post(`/add-item-cart`, dataItem),
  removeCartItem: (itemCartId: number | string) => api.delete(`/remove-item-cart/${itemCartId}`),
}

export const consultationApi = {
  addConsultation: (data: any) => api.post('/consultation', data),
}

export const orderApi = {
  checkoutOrder: (data: any) => api.post('/checkout-order', data),
  getOrders: (options?: PaginationOptions) => api.get('/orders', options),
  cancelOrder: (orderId: number) => api.put(`/orders/${orderId}/cancel`, {}),
}

export const dashboardApi = {
  getStats: () => api.get<{
    total_users: number
    total_products: number
    total_news: number
    total_orders: number
    monthly_orders: number[]
    orders_by_status: { status: string; count: number }[]
    revenue_data: number[]
  }>('/dashboard/stats'),
}
