'use client'

import { useState, useCallback } from 'react'

interface LoadingState {
  [key: string]: boolean
}

export function useLoading(initialState: LoadingState = {}) {
  const [loadingStates, setLoadingStates] = useState<LoadingState>(initialState)

  const setLoading = useCallback((key: string, loading: boolean) => {
    setLoadingStates(prev => ({
      ...prev,
      [key]: loading
    }))
  }, [])

  const isLoading = useCallback((key: string) => {
    return loadingStates[key] || false
  }, [loadingStates])

  const isAnyLoading = useCallback(() => {
    return Object.values(loadingStates).some(loading => loading)
  }, [loadingStates])

  const startLoading = useCallback((key: string) => {
    setLoading(key, true)
  }, [setLoading])

  const stopLoading = useCallback((key: string) => {
    setLoading(key, false)
  }, [setLoading])

  const withLoading = useCallback(async <T>(
    key: string,
    asyncFn: () => Promise<T>
  ): Promise<T> => {
    startLoading(key)
    try {
      const result = await asyncFn()
      return result
    } finally {
      stopLoading(key)
    }
  }, [startLoading, stopLoading])

  return {
    loadingStates,
    setLoading,
    isLoading,
    isAnyLoading,
    startLoading,
    stopLoading,
    withLoading
  }
}
