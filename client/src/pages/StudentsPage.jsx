import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/ui/Badge.jsx'
import { Button } from '../components/ui/Button.jsx'
import { Card } from '../components/ui/Card.jsx'
import { InputField, SelectField } from '../components/ui/FormField.jsx'
import { Modal } from '../components/ui/Modal.jsx'
import { PageHeader } from '../components/ui/PageHeader.jsx'
import { StateView } from '../components/ui/StateView.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getApiError, studentsApi } from '../lib/api.js'
import { formatPercent, getInitials } from '../lib/utils.js'

const initialForm = {
  fullName: '',
  email: '',
  phone: '',
  className: '',
  parentName: '',
  parentPhone: '',
  attendanceRate: 90,
}

export function StudentsPage() {
  const { user } = useAuth()
  const [students, setStudents] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [classFilter, setClassFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [busy, setBusy] = useState(false)
  const [banner, setBanner] = useState('')

  const load = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const data = await studentsApi.list()
      setStudents(data)
      setStatus(data.length ? 'success' : 'empty')
    } catch (err) {
      setError(getApiError(err))
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const classes = useMemo(() => [...new Set(students.map((item) => item.className))], [students])

  const filtered = useMemo(() => {
    return students.filter((student) => {
      const searchable = `${student.fullName} ${student.email} ${student.className}`.toLowerCase()
      const matchQuery = searchable.includes(query.toLowerCase())
      const matchStatus = statusFilter === 'all' || student.status === statusFilter
      const matchClass = classFilter === 'all' || student.className === classFilter
      return matchQuery && matchStatus && matchClass
    })
  }, [students, query, statusFilter, classFilter])

  const openCreate = () => {
    setEditing(null)
    setForm(initialForm)
    setModalOpen(true)
  }

  const openEdit = (student) => {
    setEditing(student)
    setForm({
      fullName: student.fullName,
      email: student.email,
      phone: student.phone,
      className: student.className,
      parentName: student.parentName,
      parentPhone: student.parentPhone,
      attendanceRate: student.attendanceRate,
      averageScore: student.averageScore,
      status: student.status,
    })
    setModalOpen(true)
  }

  const saveStudent = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (editing) {
        await studentsApi.update(editing.id, form)
        setBanner('Student updated successfully.')
      } else {
        await studentsApi.create(form)
        setBanner('Student created successfully.')
      }
      setModalOpen(false)
      load()
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusy(false)
    }
  }

  const removeStudent = async (studentId) => {
    if (!window.confirm('Delete this student?')) return
    setBusy(true)
    try {
      await studentsApi.remove(studentId)
      setBanner('Student deleted.')
      load()
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Students"
        subtitle="Search, filter, and manage student records."
        actions={<Button onClick={openCreate}>Add Student</Button>}
      />

      {banner ? <p className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{banner}</p> : null}
      {error && status === 'success' ? <p className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

      {status === 'loading' ? (
        <StateView state="loading" title="Loading students" description="Fetching class roster..." />
      ) : null}

      {status === 'error' ? (
        <StateView state="error" title="Unable to load students" description={error} actionLabel="Retry" onAction={load} />
      ) : null}

      {status === 'empty' ? (
        <StateView state="success" title="No students found" description="Create your first student profile to begin." />
      ) : null}

      {status === 'success' ? (
        <Card>
          <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            <InputField label="Search" placeholder="Name, class or email" value={query} onChange={(e) => setQuery(e.target.value)} />
            <SelectField label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="at-risk">At-risk</option>
              <option value="graduated">Graduated</option>
            </SelectField>
            <SelectField label="Class" value={classFilter} onChange={(e) => setClassFilter(e.target.value)}>
              <option value="all">All classes</option>
              {classes.map((className) => (
                <option key={className} value={className}>
                  {className}
                </option>
              ))}
            </SelectField>
          </div>

          <div className="-mx-6 -mb-6 mt-6 overflow-x-auto border-t border-slate-100">
            <table className="min-w-full whitespace-nowrap text-sm">
              <thead className="bg-slate-50/50">
                <tr className="text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/60">
                  <th className="px-3 py-3 font-semibold">Student</th>
                  <th className="px-3 py-3 font-semibold">Class</th>
                  <th className="px-3 py-3 font-semibold">Attendance</th>
                  <th className="px-3 py-3 font-semibold">Avg. Score</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-3 py-3 font-semibold text-right pr-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/80">
                {filtered.map((student) => (
                  <tr key={student.id} className="group transition-colors hover:bg-indigo-50/30">
                    <td className="px-3 py-3 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200 group-hover:bg-white group-hover:text-indigo-600 group-hover:ring-indigo-100">
                          {getInitials(student.fullName)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-900 transition-colors">{student.fullName}</p>
                          <p className="text-xs text-slate-500">{student.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-medium text-slate-700">{student.className}</td>
                    <td className="px-3 py-3 font-medium text-slate-700">{formatPercent(student.attendanceRate)}</td>
                    <td className="px-3 py-3 font-medium text-slate-700">{formatPercent(student.averageScore)}</td>
                    <td className="px-3 py-3">
                      <Badge value={student.status} />
                    </td>
                    <td className="px-3 py-3 pr-6 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 transition-opacity group-hover:opacity-100 lg:opacity-100">
                        <Link to={`/students/${student.id}`} className="rounded-lg px-2 py-1 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 transition-colors">
                          View Detail
                        </Link>
                        <Button variant="secondary" className="px-2.5 py-1 text-[11px] shadow-none" onClick={() => openEdit(student)}>
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          className="px-2.5 py-1 text-[11px] shadow-none"
                          onClick={() => removeStudent(student.id)}
                          disabled={user?.role !== 'admin'}
                          busy={busy}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!filtered.length ? (
              <p className="py-6 text-center text-sm text-slate-500">No students match current filters.</p>
            ) : null}
          </div>
        </Card>
      ) : null}

      <Modal
        title={editing ? 'Edit Student' : 'Create Student'}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="student-form" busy={busy}>
              {editing ? 'Save Changes' : 'Create Student'}
            </Button>
          </div>
        }
      >
        <form id="student-form" className="grid grid-cols-1 gap-3 md:grid-cols-2" onSubmit={saveStudent}>
          <InputField label="Full Name" value={form.fullName} onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))} required disabled={busy} />
          <InputField label="Email" type="email" value={form.email} onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))} required disabled={busy} />
          <InputField label="Phone" value={form.phone} onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))} required disabled={busy} />
          <InputField label="Class" value={form.className} onChange={(e) => setForm((prev) => ({ ...prev, className: e.target.value }))} required disabled={busy} />
          <InputField label="Parent Name" value={form.parentName} onChange={(e) => setForm((prev) => ({ ...prev, parentName: e.target.value }))} required disabled={busy} />
          <InputField label="Parent Phone" value={form.parentPhone} onChange={(e) => setForm((prev) => ({ ...prev, parentPhone: e.target.value }))} required disabled={busy} />
          <InputField
            label="Attendance Rate"
            type="number"
            min={0}
            max={100}
            value={form.attendanceRate}
            onChange={(e) => setForm((prev) => ({ ...prev, attendanceRate: Number(e.target.value) }))}
            required
            disabled={busy}
          />
          {editing ? (
            <SelectField
              label="Status"
              value={form.status || 'active'}
              onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
              disabled={busy}
            >
              <option value="active">Active</option>
              <option value="at-risk">At-risk</option>
              <option value="graduated">Graduated</option>
            </SelectField>
          ) : null}
        </form>
      </Modal>
    </>
  )
}
