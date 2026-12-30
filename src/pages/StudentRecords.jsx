import { useState } from 'react'
import { useLeads } from '../context/leadsStore'
import { Search } from 'lucide-react'
import { createBrandedDoc, addTable, saveDoc } from '../utils/pdfExport'
import { exportToCSV, exportToExcel } from '../utils/exportData'
import ExportMenu from '../components/ExportMenu'

function StudentRecords() {
  const { leads: students, loading } = useLeads()
  const [search, setSearch] = useState('')

  const filtered = students.filter((s) => {
    const q = search.toLowerCase()
    return s.name?.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q) || s.phone?.includes(q) || s.course_interest?.toLowerCase().includes(q)
  })

  const exportHeaders = ['Name', 'Email', 'Phone', 'City', 'Age', 'Qualification', 'Course', 'Stage', 'Score', 'Source', 'Submitted On']
  const exportRows = () => filtered.map((s) => [
    s.name || '-', s.email || '-', s.phone || '-', s.city || '-', s.age != null ? String(s.age) : '-', s.qualification || '-', s.course_interest || '-', s.status || 'Inquiry', String(s.score ?? 0), s.source || '-', s.created_at ? new Date(s.created_at).toLocaleDateString() : '-',
  ])

  const handleExportPDF = () => {
    const doc = createBrandedDoc('Student Records Report', `${filtered.length} student(s)`)
    addTable(doc, exportHeaders, exportRows(), 44)
    saveDoc(doc, `Student_Records_${Date.now()}.pdf`)
  }
  const handleExportCSV = () => exportToCSV(exportHeaders, exportRows(), `Student_Records_${Date.now()}.csv`)
  const handleExportExcel = () => exportToExcel([{ name: 'Student Records', headers: exportHeaders, rows: exportRows() }], `Student_Records_${Date.now()}.xlsx`)

  if (loading) return <p className="text-gray-400 text-center mt-10">Loading student records...</p>

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Student Records</h1>
          <p className="text-sm text-gray-500">{filtered.length} student(s) on file</p>
        </div>
        <ExportMenu onPDF={handleExportPDF} onCSV={handleExportCSV} onExcel={handleExportExcel} />
      </div>

      <div className="relative flex-1 min-w-[260px] mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
          placeholder="Search by name, email, phone or course..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-white/80 backdrop-blur-xl border border-white shadow-lg rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-left">
                <th className="px-5 py-3 font-medium">Student</th>
                <th className="px-5 py-3 font-medium">Phone</th>
                <th className="px-5 py-3 font-medium">City</th>
                <th className="px-5 py-3 font-medium">Qualification</th>
                <th className="px-5 py-3 font-medium">Course</th>
                <th className="px-5 py-3 font-medium">Stage</th>
                <th className="px-5 py-3 font-medium">Score</th>
                <th className="px-5 py-3 font-medium">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan="8" className="text-center py-8 text-gray-400">No student records found.</td></tr>
              )}
              {filtered.map((s) => (
                <tr key={s.id} className="border-t border-gray-100 hover:bg-gray-50/60 transition-colors">
                  <td className="px-5 py-3">
                    <div className="font-medium text-gray-800 capitalize">{s.name}</div>
                    <div className="text-gray-400 text-xs">{s.email}</div>
                  </td>
                  <td className="px-5 py-3 text-gray-600">{s.phone || '—'}</td>
                  <td className="px-5 py-3 text-gray-600">{s.city || '—'}</td>
                  <td className="px-5 py-3 text-gray-600">{s.qualification || '—'}</td>
                  <td className="px-5 py-3 text-gray-600">{s.course_interest || '—'}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      s.status === 'Enrolled' ? 'bg-green-100 text-green-600' :
                      s.status === 'Qualified' ? 'bg-purple-100 text-purple-600' :
                      s.status === 'Rejected' ? 'bg-red-100 text-red-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>{s.status || 'Inquiry'}</span>
                  </td>
                  <td className={`px-5 py-3 font-semibold ${s.score > 70 ? 'text-red-500' : s.score > 40 ? 'text-amber-500' : 'text-blue-500'}`}>{s.score ?? 0}</td>
                  <td className="px-5 py-3 text-gray-500 text-xs">{s.created_at ? new Date(s.created_at).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default StudentRecords
