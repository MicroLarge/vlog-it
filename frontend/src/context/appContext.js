import { createContext, useContext } from 'react'

export const AppContext = createContext(null)

/**
 * Access global Vlog IT application state and actions.
 */
export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return ctx
}
