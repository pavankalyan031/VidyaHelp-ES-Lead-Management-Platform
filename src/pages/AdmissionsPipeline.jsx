import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { useLeads } from '../context/leadsStore'
import { Search } from 'lucide-react'
import { createBrandedDoc, addTable, saveDoc } from '../utils/pdfExport'
import { exportToCSV, exportToExcel } from '../utils/exportData'
import ExportMenu from '../components/ExportMenu'

const stageStyles = {
  Inquiry: 'bg-gray-100 text-gray-600',
  'Application Received': 'bg-blue-100 text-blue-600',
  'Documents Verified': 'bg-cyan-100 text-cyan-600',
  'Interview Scheduled': 'bg-amber-100 text-amber-600',
  'Offer Issued': 'bg-purple-100 text-purple-600',
  Enrolled: 'bg-green-100 text-green-600',
  Rejected: 'bg-red-100 text-red-600',
}

const ALL_STAGES = ['Inquiry', 'Application Received', 'Documents Verified', 'Interview Scheduled', 'Offer Issued', 'Enrolled', 'Rejected']

const scoreColor = (score) => {
  if (score > 70) return 'text-red-500'
  if (score > 40) return 'text-amber-500'
  return 'text-blue-500'
}

function AdmissionsPipeline() {
  const { leads: applicants, loading, refreshLeads } = useLeads()
  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState('All')

  const updateStage = async (applicantId, newStage) => {
    await supabase.from('leads').update({ status: newStage }).eq('id', applicantId)
    refreshLeads()
  }

  const filtered = applicants.filter((applicant) => {
    const matchesSearch = applicant.name?.toLowerCase().includes(search.toLowerCase())
    const matchesStage = stageFilter === 'All' || applicant.status === stageFilter
    return matchesSearch && matchesStage
  })

  const exportHeaders = ['Name', 'Email', 'Phone', 'Course', 'City', 'Stage', 'Score']
  const exportRows = () => filtered.map((a) => [
    a.name || '-', a.email || '-', a.phone || '-', a.course_interest || '-', a.city || '-', a.status || 'Inquiry', String(a.score ?? 0),
  ])

  const handleExportPDF = () => {
    const doc = createBrandedDoc('Admissions Pipeline Report', `${filtered.length} applicant(s) — stage: ${stageFilter}`)
    addTable(doc, exportHeaders, exportRows(), 44)
    saveDoc(doc, `Admissions_Pipeline_${Date.now()}.pdf`)
  }
  const handleExportCSV = () => exportToCSV(exportHeaders, exportRows(), `Admissions_Pipeline_${Date.now()}.csv`)
  const handleExportExcel = () => exportToExcel([{ name: 'Applicants', headers: exportHeaders, rows: exportRows() }], `Admissions_Pipeline_${Date.now()}.xlsx`)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Admissions Pipeline</h1>
          <p className="text-sm text-gray-500">{filtered.length} applicant(s) found</p>
        </div>
        <ExportMenu onPDF={handleExportPDF} onCSV={handleExportCSV} onExcel={handleExportExcel} />
      </div>

      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-sm outline-none"
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
        >
          <option>All</option>
          {ALL_STAGES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white/80 backdrop-blur-xl border border-white shadow-lg rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-left">
                <th className="px-5 py-3 font-medium">Applicant</th>
                <th className="px-5 py-3 font-medium">Course</th>
                <th className="px-5 py-3 font-medium">City</th>
                <th className="px-5 py-3 font-medium">Stage</th>
                <th className="px-5 py-3 font-medium">Score</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan="5" className="text-center py-8 text-gray-400">Loading applicants...</td></tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan="5" className="text-center py-8 text-gray-400">No applicants found.</td></tr>
              )}
              {filtered.map((applicant) => (
                <tr key={applicant.id} className="border-t border-gray-100 hover:bg-gray-50/60 transition-colors">
                  <td className="px-5 py-3">
                    <div className="font-medium text-gray-800 capitalize">{applicant.name}</div>
                    <div className="text-gray-400 text-xs">{applicant.email}</div>
                  </td>
                  <td className="px-5 py-3 text-gray-600">{applicant.course_interest || '-'}</td>
                  <td className="px-5 py-3 text-gray-600">{applicant.city || '-'}</td>
                  <td className="px-5 py-3">
                    <select
                      value={applicant.status || 'Inquiry'}
                      onChange={(e) => updateStage(applicant.id, e.target.value)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border-0 outline-none cursor-pointer ${stageStyles[applicant.status] || stageStyles.Inquiry}`}
                    >
                      {ALL_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className={`px-5 py-3 font-semibold ${scoreColor(applicant.score)}`}>{applicant.score ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default AdmissionsPipeline
