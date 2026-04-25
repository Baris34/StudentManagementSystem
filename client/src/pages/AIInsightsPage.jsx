import { useCallback, useEffect, useState } from 'react'
import { Badge } from '../components/ui/Badge.jsx'
import { Card } from '../components/ui/Card.jsx'
import { PageHeader } from '../components/ui/PageHeader.jsx'
import { SelectField } from '../components/ui/FormField.jsx'
import { StateView } from '../components/ui/StateView.jsx'
import { analyticsApi, getApiError, studentsApi } from '../lib/api.js'

export function AIInsightsPage() {
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [classData, setClassData] = useState(null)
  const [students, setStudents] = useState([])
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [studentInsight, setStudentInsight] = useState(null)
  const [studentLoading, setStudentLoading] = useState(false)

  const loadPage = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const [classInsights, studentList] = await Promise.all([analyticsApi.classLevel(), studentsApi.list()])
      setClassData(classInsights)
      setStudents(studentList)
      const firstId = studentList[0]?.id
      if (firstId) {
        setSelectedStudentId(String(firstId))
      }
      setStatus('success')
    } catch (err) {
      setError(getApiError(err))
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    loadPage()
  }, [loadPage])

  const loadStudentInsight = useCallback(async (studentId) => {
    if (!studentId) return
    setStudentLoading(true)
    try {
      const insight = await analyticsApi.studentLevel(studentId)
      setStudentInsight(insight)
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setStudentLoading(false)
    }
  }, [])

  useEffect(() => {
    if (selectedStudentId) {
      loadStudentInsight(selectedStudentId)
    }
  }, [selectedStudentId, loadStudentInsight])

  if (status === 'loading') {
    return <StateView state="loading" title="Loading AI insights" description="Crunching class and student trends..." />
  }

  if (status === 'error') {
    return <StateView state="error" title="Unable to load AI insights" description={error} actionLabel="Retry" onAction={loadPage} />
  }

  if (!classData?.classes?.length) {
    return <StateView state="success" title="No insight data available" description="Add students and scores first." />
  }

  return (
    <>
      <PageHeader title="AI Insights" subtitle="Student-level and class-level recommendation center." />

      <div className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        {classData.classes.map((classItem) => (
          <Card key={classItem.className}>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-base font-semibold">{classItem.className}</h3>
              <Badge value={classItem.atRiskCount > 0 ? 'high' : 'low'} />
            </div>
            <p className="text-sm text-slate-600">Class average: {classItem.classAverage}%</p>
            <p className="text-sm text-slate-600">At-risk students: {classItem.atRiskCount}</p>
            <p className="mt-2 text-sm text-slate-700">{classItem.insights.classPerformanceSummary}</p>

            {classItem.insights.weakTopics?.length ? (
              <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                <p className="font-medium">Weak topics</p>
                <ul className="mt-1 list-disc pl-4">
                  {classItem.insights.weakTopics.map((topic) => (
                    <li key={`${classItem.className}-${topic.subject}`}>
                      {topic.subject} ({topic.averagePercent}%)
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-slate-700">
              {classItem.insights.insights.map((insight) => (
                <li key={insight}>{insight}</li>
              ))}
            </ul>

            <ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-slate-700">
              {classItem.insights.improvementRecommendations?.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
        ))}
      </div>

      <Card>
        <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <SelectField
            label="Student Insight"
            value={selectedStudentId}
            onChange={(event) => setSelectedStudentId(event.target.value)}
          >
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.fullName} ({student.className})
              </option>
            ))}
          </SelectField>
        </div>

        {studentLoading ? (
          <StateView state="loading" title="Loading student insight" description="Analyzing student trajectory..." />
        ) : !studentInsight ? (
          <StateView state="success" title="No student selected" description="Choose a student to view insight details." />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200 p-4">
              <p className="text-xs uppercase text-slate-500">Risk level</p>
              <div className="mt-2">
                <Badge value={studentInsight.insights.riskLevel} />
              </div>
              <p className="mt-2 text-sm text-slate-600">Trend: {studentInsight.insights.trend.direction}</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 lg:col-span-2">
              <p className="text-xs uppercase text-slate-500">Performance summary</p>
              <p className="mt-2 text-sm text-slate-700">{studentInsight.insights.performanceSummary}</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 lg:col-span-2">
              <p className="text-xs uppercase text-slate-500">Recommendations</p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-slate-700">
                {(studentInsight.insights.suggestedActionPlan || studentInsight.insights.recommendations || []).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-slate-200 p-4">
              <p className="text-xs uppercase text-slate-500">Recommended study focus</p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-slate-700">
                {(studentInsight.insights.recommendedStudyFocus?.length
                  ? studentInsight.insights.recommendedStudyFocus
                  : ['Maintain balanced revision across core subjects.']).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Card>
    </>
  )
}
