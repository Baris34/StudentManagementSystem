import { useCallback, useEffect, useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { BookOpen, CheckCircle, TrendingUp } from 'lucide-react'
import { Badge } from '../components/ui/Badge.jsx'
import { Card } from '../components/ui/Card.jsx'
import { PageHeader } from '../components/ui/PageHeader.jsx'
import { StateView } from '../components/ui/StateView.jsx'
import { StatCard } from '../components/ui/StatCard.jsx'
import { analyticsApi, getApiError, studentsApi } from '../lib/api.js'
import { formatDate, formatPercent } from '../lib/utils.js'

export function StudentDashboardPage() {
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [student, setStudent] = useState(null)
  const [analytics, setAnalytics] = useState(null)

  const load = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const myData = await studentsApi.getMe()
      const myAnalytics = await analyticsApi.studentLevel(myData.id)
      setStudent(myData)
      setAnalytics(myAnalytics)
      setStatus('success')
    } catch (err) {
      setError(getApiError(err))
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (status === 'loading') {
    return <StateView state="loading" title="Loading your dashboard" description="Gathering your performance metrics..." />
  }

  if (status === 'error') {
    return <StateView state="error" title="Unable to load dashboard" description={error} actionLabel="Retry" onAction={load} />
  }

  const scoreBreakdown = analytics.scoreBreakdown || []

  return (
    <>
      <PageHeader title="My Dashboard" subtitle={`Welcome back to Class ${student.className}, ${student.fullName.split(' ')[0]}!`} />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Average Score" value={formatPercent(student.averageScore)} icon={CheckCircle} />
        <StatCard label="Attendance Rate" value={formatPercent(student.attendanceRate)} icon={TrendingUp} />
        <Card className="flex flex-col justify-center gap-2">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Current Standing</p>
          <div>
            <Badge value={student.status} className="text-sm px-3 py-1" />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <h3 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">My Performance Trend</h3>
          {!scoreBreakdown.length ? (
            <StateView state="success" title="No exam history" description="Once you complete exams, your chart will appear here." />
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={scoreBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="title" stroke="#94a3b8" />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Line type="monotone" dataKey="percent" name="Score %" stroke="#6366f1" strokeWidth={3} dot={{ r: 4, fill: '#6366f1' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="h-5 w-5 text-indigo-500" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Study Recommendations</h3>
          </div>
          <div className="space-y-4 text-sm mt-4">
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{analytics.insights.performanceSummary}</p>
            
            <div className="rounded-xl border border-indigo-100 dark:border-indigo-900/30 bg-indigo-50/50 dark:bg-indigo-900/10 p-4">
              <p className="text-xs uppercase tracking-wider text-indigo-800 dark:text-indigo-400 font-semibold mb-2">Suggested Focus</p>
              <p className="text-slate-700 dark:text-slate-300 font-medium">
                {(analytics.insights.recommendedStudyFocus || []).join(', ') || 'Balanced revision across all subjects'}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold mb-2">Next Steps</p>
              <ul className="list-disc space-y-2 pl-4 text-slate-600 dark:text-slate-400">
                {(analytics.insights.suggestedActionPlan || analytics.insights.recommendations || []).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </Card>

        <Card className="xl:col-span-3">
          <h3 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">Recent Exam Results</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50/50 dark:bg-slate-900/50">
                <tr className="text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/60 dark:border-slate-800">
                  <th className="px-4 py-3">Exam</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/80 dark:divide-slate-800">
                {scoreBreakdown.slice().reverse().map((score) => (
                  <tr key={`${score.title}-${score.examDate}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{score.title}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{score.subject}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-500">{formatDate(score.examDate)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-indigo-600 dark:text-indigo-400">{formatPercent(score.percent)}</td>
                  </tr>
                ))}
                {!scoreBreakdown.length && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">No exam results found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  )
}
