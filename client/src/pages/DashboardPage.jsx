import { useCallback, useEffect, useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { AlertCircle, Calendar, GraduationCap, TrendingUp, Users } from 'lucide-react'
import { Card } from '../components/ui/Card.jsx'
import { PageHeader } from '../components/ui/PageHeader.jsx'
import { StateView } from '../components/ui/StateView.jsx'
import { StatCard } from '../components/ui/StatCard.jsx'
import { analyticsApi, examsApi, getApiError, scoresApi, studentsApi } from '../lib/api.js'
import { average, formatDate, formatPercent, getInitials } from '../lib/utils.js'

export function DashboardPage() {
  const [data, setData] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const [metrics, students, exams, scores] = await Promise.all([
        analyticsApi.dashboard(),
        studentsApi.list(),
        examsApi.list(),
        scoresApi.list(),
      ])

      setData({ metrics, students, exams, scores })
      setStatus(students.length ? 'success' : 'empty')
    } catch (err) {
      setError(getApiError(err))
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const computed = useMemo(() => {
    if (!data) return null
    const averageAttendance = average(data.students.map((student) => student.attendanceRate))
    const topPerformers = [...data.students].sort((a, b) => b.averageScore - a.averageScore).slice(0, 5)
    const needsAttention = data.students.filter(
      (student) => student.status === 'at-risk' || student.attendanceRate < 75,
    )
    const recentExams = [...data.exams]
      .sort((a, b) => new Date(b.examDate) - new Date(a.examDate))
      .slice(0, 5)

    const classMap = new Map()
    data.students.forEach((student) => {
      const item = classMap.get(student.className) || {
        className: student.className,
        totalScore: 0,
        count: 0,
      }
      item.totalScore += student.averageScore
      item.count += 1
      classMap.set(student.className, item)
    })

    const classAverages = [...classMap.values()].map((item) => ({
      className: item.className,
      averageScore: Number((item.totalScore / item.count).toFixed(2)),
    }))

    return {
      averageAttendance,
      topPerformers,
      needsAttention,
      recentExams,
      classAverages,
    }
  }, [data])

  if (status === 'loading') {
    return <StateView state="loading" title="Loading dashboard" description="Gathering student metrics..." />
  }

  if (status === 'error') {
    return (
      <StateView
        state="error"
        title="Unable to load dashboard"
        description={error}
        actionLabel="Retry"
        onAction={load}
      />
    )
  }

  if (status === 'empty') {
    return (
      <StateView
        state="success"
        title="No students yet"
        description="Add students to unlock dashboard insights and analytics."
      />
    )
  }

  return (
    <>
      <PageHeader title="Dashboard" subtitle="School performance overview and priority actions." />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total students" value={data.metrics.totalStudents} icon={Users} />
        <StatCard label="At-risk students" value={data.metrics.atRiskStudents} icon={AlertCircle} />
        <StatCard label="Average success score" value={formatPercent(data.metrics.schoolAverage)} icon={GraduationCap} />
        <StatCard label="Average attendance" value={formatPercent(computed.averageAttendance)} icon={TrendingUp} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <h3 className="mb-4 text-base font-semibold text-slate-900">Class success comparison</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={computed.classAverages}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="className" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="averageScore" fill="#4f46e5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="mb-3 text-base font-semibold text-slate-900">Recent exams</h3>
          <ul className="space-y-3">
            {computed.recentExams.map((exam) => (
              <li key={exam.id} className="group flex items-start gap-3 rounded-xl border border-slate-100 p-3 transition-colors hover:bg-slate-50">
                <div className="mt-0.5 rounded-lg border border-slate-200 bg-white p-1.5 shadow-sm text-indigo-500">
                  <Calendar className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">{exam.title}</p>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 mt-1">
                    {exam.subject} • Class {exam.className}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">{formatDate(exam.examDate)}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h3 className="mb-3 text-base font-semibold text-slate-900">Top performers</h3>
          <ul className="space-y-3">
            {computed.topPerformers.map((student) => (
              <li key={student.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-white p-3 transition-all hover:shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                    {getInitials(student.fullName)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{student.fullName}</p>
                    <p className="text-xs text-slate-500">Class {student.className}</p>
                  </div>
                </div>
                <div className="flex h-8 items-center justify-center rounded-lg bg-emerald-50 px-2.5 font-bold text-emerald-700">
                  {formatPercent(student.averageScore)}
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h3 className="mb-3 text-base font-semibold text-slate-900">Students needing attention</h3>
          {computed.needsAttention.length ? (
            <ul className="space-y-3">
              {computed.needsAttention.slice(0, 6).map((student) => (
                <li key={student.id} className="flex items-center gap-3 rounded-xl border border-amber-100 bg-amber-50/50 p-3 transition-colors hover:bg-amber-50">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-700">
                    {getInitials(student.fullName)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-800">{student.fullName}</p>
                    <p className="text-xs text-slate-500">Class {student.className}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium text-amber-700">Avg: {formatPercent(student.averageScore)}</p>
                    <p className="text-[10px] text-amber-600/80 mt-0.5">Att: {formatPercent(student.attendanceRate)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-center">
              <p className="text-sm font-medium text-emerald-700">All students are currently in healthy standing.</p>
            </div>
          )}
        </Card>

        <Card>
          <h3 className="mb-3 text-base font-semibold text-slate-900">Verification snapshot</h3>
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 relative overflow-hidden group transition-all hover:bg-indigo-50">
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-indigo-500/10 blur-2xl transition-all group-hover:bg-indigo-500/20" />
            <p className="text-sm font-medium text-indigo-900">
              Data loaded successfully from API.
            </p>
            <div className="mt-3 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-indigo-600/80">
              <span>Exams: {data.metrics.totalExams}</span>
              <span>Scores: {data.metrics.totalScores}</span>
            </div>
          </div>
        </Card>
      </div>
    </>
  )
}
