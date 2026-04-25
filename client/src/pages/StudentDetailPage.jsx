import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Badge } from '../components/ui/Badge.jsx'
import { Card } from '../components/ui/Card.jsx'
import { PageHeader } from '../components/ui/PageHeader.jsx'
import { StateView } from '../components/ui/StateView.jsx'
import { analyticsApi, getApiError, studentsApi } from '../lib/api.js'
import { formatDate, formatPercent } from '../lib/utils.js'

export function StudentDetailPage() {
  const { id } = useParams()
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [student, setStudent] = useState(null)
  const [analytics, setAnalytics] = useState(null)

  const load = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const [studentData, analyticsData] = await Promise.all([
        studentsApi.getById(id),
        analyticsApi.studentLevel(id),
      ])
      setStudent(studentData)
      setAnalytics(analyticsData)
      setStatus('success')
    } catch (err) {
      setError(getApiError(err))
      setStatus('error')
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  if (status === 'loading') {
    return <StateView state="loading" title="Loading student" description="Collecting student profile and history..." />
  }

  if (status === 'error') {
    return <StateView state="error" title="Unable to load student" description={error} actionLabel="Retry" onAction={load} />
  }

  const scoreBreakdown = analytics.scoreBreakdown || []

  return (
    <>
      <PageHeader title={student.fullName} subtitle={`Class ${student.className} • ${student.email}`} />

      <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-slate-500">Attendance</p>
          <p className="mt-1 text-2xl font-semibold">{formatPercent(student.attendanceRate)}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Average score</p>
          <p className="mt-1 text-2xl font-semibold">{formatPercent(student.averageScore)}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Status</p>
          <div className="mt-2">
            <Badge value={student.status} />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <h3 className="mb-4 text-base font-semibold">Performance history</h3>
          {!scoreBreakdown.length ? (
            <StateView state="success" title="No exam history" description="Add scores from Exams page to see trend chart." />
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={scoreBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="title" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="percent" stroke="#4f46e5" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card>
          <h3 className="mb-3 text-base font-semibold">AI insight summary</h3>
          <div className="space-y-3 text-sm">
            <p className="text-slate-700">{analytics.insights.performanceSummary}</p>
            <p>
              Risk level: <Badge value={analytics.insights.riskLevel} />
            </p>
            <p className="text-slate-600">
              Trend: {analytics.insights.trend.direction} ({analytics.insights.trend.delta})
            </p>
            <ul className="list-disc space-y-1 pl-5 text-slate-700">
              {(analytics.insights.suggestedActionPlan || analytics.insights.recommendations || []).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div>
              <p className="text-xs uppercase text-slate-500">Recommended study focus</p>
              <p className="mt-1 text-slate-700">
                {(analytics.insights.recommendedStudyFocus || []).join(', ') || 'Balanced revision plan'}
              </p>
            </div>
          </div>
        </Card>

        <Card className="xl:col-span-3">
          <h3 className="mb-3 text-base font-semibold">Exam history table</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-3 py-2">Exam</th>
                  <th className="px-3 py-2">Subject</th>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scoreBreakdown.map((score) => (
                  <tr key={`${score.title}-${score.examDate}`}>
                    <td className="px-3 py-2">{score.title}</td>
                    <td className="px-3 py-2">{score.subject}</td>
                    <td className="px-3 py-2">{formatDate(score.examDate)}</td>
                    <td className="px-3 py-2">{formatPercent(score.percent)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  )
}
