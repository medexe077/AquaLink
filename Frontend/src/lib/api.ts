// API utilities for the frontend application

// Cookie utility function
const getCookie = (name: string): string | null => {
  if (typeof document === 'undefined') return null
  
  const nameEQ = name + '='
  const ca = document.cookie.split(';')
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i]
    while (c.charAt(0) === ' ') c = c.substring(1, c.length)
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length)
  }
  return null
}

// SWR fetcher function with cookie-based authentication
export const fetcher = async (url: string) => {
  const token = getCookie('auth-token')
  
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  return response.json()
}

// API base URL
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL

// Common API endpoints
export const API_ENDPOINTS = {
  // Auth endpoints
  LOGIN: '/api/login',
  REGISTER: '/api/register',
  LOGOUT: '/api/logout',
  USER: '/api/user',
  
  // Admin endpoints
  ADMIN_STATS: '/api/admin/stats',
  ADMIN_FARMERS: '/api/admin/farmers',
  ADMIN_PENDING_REVIEWS: '/api/admin/pending-reviews',
  ADMIN_FARMER_DETAILS: (id: string) => `/api/admin/farmers/${id}`,
  ADMIN_APPROVE_FARMER: (id: string) => `/api/admin/farmers/${id}/approve`,
  ADMIN_REJECT_FARMER: (id: string) => `/api/admin/farmers/${id}/reject`,
}

// Helper function to build full API URLs
export const buildApiUrl = (endpoint: string, params?: Record<string, string>) => {
  let url = `${API_BASE_URL}${endpoint}`
  
  if (params) {
    const searchParams = new URLSearchParams(params)
    url += `?${searchParams.toString()}`
  }
  
  return url
}
