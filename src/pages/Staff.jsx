import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { Search, Mail, Phone, Building2, Clock } from 'lucide-react'
import { createBrandedDoc, addTable, saveDoc } from '../utils/pdfExport'
import { exportToCSV, exportToExcel } from '../utils/exportData'
import ExportMenu from '../components/ExportMenu'

const statusStyles = {
  Active: 'bg-green-100 text-green-600',
  'On Leave': 'bg-amber-100 text-amber-600',
  Inactive: 'bg-red-100 text-red-600',
}

function Staff() {
  const [staff, setStaff] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchStaff = async () => {
    setLoading(true)
    const { data, error } = await supabase.from('counselors').select('*').order('name')
    if (!error) setStaff(data)
    setLoading(false)
  }

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    fetchStaff()
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  const filtered = staff.filter((p) => {
    const q = search.toLowerCase()
    return p.name?.toLowerCase().includes(q) || p.email?.toLowerCase().includes(q) || p.phone?.includes(q)
  })

  const exportHeaders = ['Name', 'Email', 'Phone', 'Role', 'Department', 'Status', 'Joined On']
  const exportRows = () => filtered.map((p) => [
    p.name || '-', p.email || '-', p.phone || '-', p.role || 'Admissions Counselor', p.department || 'Admissions', p.status || 'Active', p.created_at ? new Date(p.created_at).toLocaleDateString() : '-',
  ])

  const handleExportPDF = () => {
    const doc = createBrandedDoc('Staff Directory Report', `${filtered.length} staff member(s)`)
    addTable(doc, exportHeaders, exportRows(), 44)
    saveDoc(doc, `Staff_Directory_${Date.now()}.pdf`)
  }
  const handleExportCSV = () => exportToCSV(exportHeaders, exportRows(), `Staff_Directory_${Date.now()}.csv`)
  const handleExportExcel = () => exportToExcel([{ name: 'Staff', headers: exportHeaders, rows: exportRows() }], `Staff_Directory_${Date.now()}.xlsx`)

  if (loading) return <p className="text-gray-400 text-center mt-10">Loading staff directory...</p>

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Staff Directory</h1>
          <p className="text-sm text-gray-500">{filtered.length} staff member(s)</p>
        </div>
        <ExportMenu onPDF={handleExportPDF} onCSV={handleExportCSV} onExcel={handleExportExcel} />
      </div>

      <div className="relative flex-1 min-w-[260px] mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
          placeholder="Search by name, email or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.length === 0 && (
          <div className="col-span-3 text-center py-20 text-gray-400">No staff members found.</div>
        )}
        {filtered.map((p) => (
          <div key={p.id} className="bg-white/80 backdrop-blur-xl border border-white shadow-lg rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                {p.name?.[0] || '?'}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-800 capitalize truncate">{p.name}</div>
                <div className="text-xs text-gray-500">{p.role || 'Admissions Counselor'} · {p.department || 'Admissions'}</div>
              </div>
            </div>
            <div className="space-y-2 text-sm text-gray-700">
              <div className="flex items-center gap-2"><Mail size={16} /> <span className="truncate">{p.email || '—'}</span></div>
              <div className="flex items-center gap-2"><Phone size={16} /> <span>{p.phone || '—'}</span></div>
              <div className="flex items-center gap-2"><Building2 size={16} /> <span className="truncate">{p.department || 'Admissions'}</span></div>
              <div className="flex items-center gap-2"><Clock size={16} /> <span>{p.created_at ? new Date(p.created_at).toLocaleDateString() : '—'}</span></div>
              <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${statusStyles[p.status] || statusStyles.Active}`}>
                {p.status || 'Active'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Staff
