import { createContext, useContext } from 'react'

const LeadsContext = createContext(null)

export function useLeads() {
  const ctx = useContext(LeadsContext)
  if (!ctx) throw new Error('useLeads must be used within LeadsProvider')
  return ctx
}

export default LeadsContext
