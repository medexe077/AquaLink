'use client'

import { createContext, useContext, ReactNode } from 'react'
import { useLoading } from '@/hooks/use-loading'

interface LoadingContextType {
  isLoading: (key: string) => boolean
  isAnyLoading: () => boolean
  startLoading: (key: string) => void
  stopLoading: (key: string) => void
  withLoading: <T>(key: string, asyncFn: () => Promise<T>) => Promise<T>
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined)

export function LoadingProvider({ children }: { children: ReactNode }) {
  const {
    isLoading,
    isAnyLoading,
    startLoading,
    stopLoading,
    withLoading
  } = useLoading()

  return (
    <LoadingContext.Provider value={{
      isLoading,
      isAnyLoading,
      startLoading,
      stopLoading,
      withLoading
    }}>
      {children}
    </LoadingContext.Provider>
  )
}

export const useLoadingContext = () => {
  const context = useContext(LoadingContext)
  if (context === undefined) {
    throw new Error('useLoadingContext must be used within a LoadingProvider')
  }
  return context
}
