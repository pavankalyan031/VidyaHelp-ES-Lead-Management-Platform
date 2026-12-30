import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import PublicApply from './pages/PublicApply'
import Login from './pages/Login'
import { LeadsProvider } from './context/LeadsContext'

const DashboardHome = lazy(() => import('./pages/DashboardHome'))
const AdmissionsPipeline = lazy(() => import('./pages/AdmissionsPipeline'))
const StudentRecords = lazy(() => import('./pages/StudentRecords'))
const ImportLeads = lazy(() => import('./components/ImportLeads'))
const Staff = lazy(() => import('./pages/Staff'))
const AnalyticsDashboard = lazy(() => import('./pages/AnalyticsDashboard'))
const AutomationWorkflow = lazy(() => import('./pages/AutomationWorkflow'))
const CounselorHub = lazy(() => import('./pages/CounselorHub'))

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicApply />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<ProtectedRoute><LeadsProvider><Layout /></LeadsProvider></ProtectedRoute>}>
          <Route index element={<Suspense fallback={<p className="text-gray-400 text-center mt-10">Loading...</p>}><DashboardHome /></Suspense>} />
          <Route path="admissions" element={<Suspense fallback={<p className="text-gray-400 text-center mt-10">Loading...</p>}><AdmissionsPipeline /></Suspense>} />
          <Route path="students" element={<Suspense fallback={<p className="text-gray-400 text-center mt-10">Loading...</p>}><StudentRecords /></Suspense>} />
          <Route path="import" element={<Suspense fallback={<p className="text-gray-400 text-center mt-10">Loading...</p>}><ImportLeads /></Suspense>} />
          <Route path="staff" element={<Suspense fallback={<p className="text-gray-400 text-center mt-10">Loading...</p>}><Staff /></Suspense>} />
          <Route path="reports" element={<Suspense fallback={<p className="text-gray-400 text-center mt-10">Loading...</p>}><AnalyticsDashboard /></Suspense>} />
          <Route path="automation" element={<Suspense fallback={<p className="text-gray-400 text-center mt-10">Loading...</p>}><AutomationWorkflow /></Suspense>} />
          <Route path="assignment" element={<Suspense fallback={<p className="text-gray-400 text-center mt-10">Loading...</p>}><CounselorHub /></Suspense>} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
