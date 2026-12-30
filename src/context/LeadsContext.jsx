import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import LeadsContext from './leadsStore'

export function LeadsProvider({ children }) {
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchLeads = async () => {
    setLoading(true)
    const { data, error } = await supabase.from('leads').select('*').order('created_at', { ascending: false })
    if (!error) setLeads(data ?? [])
    setLoading(false)
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchLeads()
  }, [])

  const refreshLeads = fetchLeads

  const value = { leads, loading, refreshLeads }

  return <LeadsContext.Provider value={value}>{children}</LeadsContext.Provider>
}
