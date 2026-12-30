import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { trackAndGetVisits } from '../utils/visitTracker'
import { Download } from 'lucide-react'

const QUALIFICATIONS = ['10th Completed', '12th Completed', 'Diploma', 'Graduate', 'Post Graduate']
const COURSES = ['BTech', 'Diploma', 'BCA', 'MBA', 'Data Science', 'Other']

function PublicApply() {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', city: '',
    qualification: '', course_interest: '', age: '', downloaded_brochure: false,
  })
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const [visits, setVisits] = useState(0)

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setVisits(trackAndGetVisits())
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleDownloadBrochure = () => {
    const tempLink = document.createElement('a')
    tempLink.href = '/brochure.pdf'
    tempLink.download = 'VidyaHelp ES CRM_Brochure.pdf'
    document.body.appendChild(tempLink)
    tempLink.click()
    document.body.removeChild(tempLink)
    setForm((f) => ({ ...f, downloaded_brochure: true }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMsg('')
    const { error } = await supabase.from('leads').insert([{
      ...form,
      age: form.age ? parseInt(form.age) : null,
      website_visits: visits,
      source: 'Website',
    }])
    setLoading(false)
    if (error) {
      console.error('Supabase insert error:', error)
      setMsg('Error: ' + error.message)
    } else {
      setMsg('Thank you! Our team will reach out to you shortly.')
      setForm({ name: '', email: '', phone: '', city: '', qualification: '', course_interest: '', age: '', downloaded_brochure: false })
    }
  }

  const inputClass = "w-full px-4 py-3.5 rounded-2xl bg-white border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder-gray-400 text-gray-800"

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-50 via-cyan-50 to-purple-50 p-4 sm:p-8 lg:p-10">

      <div className="relative z-10 w-full max-w-md lg:max-w-lg backdrop-blur-xl bg-white/90 border border-white shadow-2xl rounded-[1.5rem] p-6 sm:p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-accent mb-4 text-white font-bold text-lg shadow-lg shadow-primary/30">V</div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Apply to VidyaHelp ES CRM</h1>
          <p className="text-gray-500 mt-2 text-sm">Start your enrollment journey with us today</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <input className={inputClass} name="name" placeholder="Full Name" value={form.name} onChange={handleChange} required />
            <input className={inputClass} name="email" type="email" placeholder="Email Address" value={form.email} onChange={handleChange} required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <input className={inputClass} name="phone" placeholder="Phone Number" value={form.phone} onChange={handleChange} required />
            <input className={inputClass} name="city" placeholder="City" value={form.city} onChange={handleChange} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <input className={inputClass} name="age" type="number" placeholder="Age" value={form.age} onChange={handleChange} />
            <select className={inputClass} name="qualification" value={form.qualification} onChange={handleChange} required>
              <option value="" disabled>Highest qualification</option>
              {QUALIFICATIONS.map((q) => <option key={q} value={q}>{q}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <select className={inputClass} name="course_interest" value={form.course_interest} onChange={handleChange} required>
              <option value="" disabled>Course interested in</option>
              {COURSES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <label className="flex items-center gap-3 text-sm text-gray-600 px-5 py-3.5 rounded-2xl bg-gray-50 border border-gray-100 cursor-pointer">
              <input type="checkbox" name="downloaded_brochure" checked={form.downloaded_brochure} onChange={handleChange} className="w-4 h-4 accent-primary" />
              I have downloaded the brochure
            </label>
          </div>

          <button
            type="button"
            onClick={handleDownloadBrochure}
            className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl bg-white border border-primary/30 text-primary text-sm font-medium shadow-lg shadow-primary/20 hover:bg-primary/5 hover:shadow-xl transition-all disabled:opacity-60"
          >
            <Download size={16} />
            Download Brochure
          </button>

          <button type="submit" disabled={loading}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-primary to-accent text-white font-bold text-base shadow-lg shadow-primary/30 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-60">
            {loading ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>

        {msg && <p className={`text-center mt-6 text-sm font-medium ${msg.includes('Thank you') ? 'text-green-600' : 'text-red-500'}`}>{msg}</p>}

        <div className="text-center mt-10 space-y-2 border-t border-gray-100 pt-6">
          <p className="text-xs text-gray-400">
            <Link to="/login" className="text-primary font-medium hover:text-accent transition-colors">Employee Login</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default PublicApply
