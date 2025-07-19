'use client'

import { useAuth } from '@/contexts/auth-context'
import LoadingSpinner from '@/components/ui/loading-spinner'

export default function Dashboard() {
  const { user, logout } = useAuth()

  if (!user) {
    return <LoadingSpinner fullScreen text="Loading dashboard..." />
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
      <p>Welcome, {user.name}!</p>
      <p>Email: {user.email}</p>
      <button 
        onClick={logout}
        className="mt-4 bg-red-500 text-white px-4 py-2 rounded"
      >
        Logout
      </button>
    </div>
  )
}