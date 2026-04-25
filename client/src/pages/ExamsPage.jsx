import { useCallback, useEffect, useState } from 'react'
import { Badge } from '../components/ui/Badge.jsx'
import { Button } from '../components/ui/Button.jsx'
import { Card } from '../components/ui/Card.jsx'
import { InputField, SelectField } from '../components/ui/FormField.jsx'
import { PageHeader } from '../components/ui/PageHeader.jsx'
import { StateView } from '../components/ui/StateView.jsx'
import { examsApi, getApiError, scoresApi, studentsApi } from '../lib/api.js'
import { formatDate } from '../lib/utils.js'

const examInitial = {
  title: '',
  subject: '',
  className: '',
  examDate: '',
  maxScore: 100,
}

const scoreInitial = {
  studentId: '',
  examId: '',
  score: '',
}

export function ExamsPage() {
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [exams, setExams] = useState([])
  const [students, setStudents] = useState([])
  const [scores, setScores] = useState([])
  const [examForm, setExamForm] = useState(examInitial)
  const [scoreForm, setScoreForm] = useState(scoreInitial)
  const [busyExam, setBusyExam] = useState(false)
  const [busyScore, setBusyScore] = useState(false)
  const [success, setSuccess] = useState('')

  const load = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const [examData, studentData, scoreData] = await Promise.all([
        examsApi.list(),
        studentsApi.list(),
        scoresApi.list(),
      ])
      setExams(examData)
      setStudents(studentData)
      setScores(scoreData)
      setStatus('success')
    } catch (err) {
      setStatus('error')
      setError(getApiError(err))
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const createExam = async (event) => {
    event.preventDefault()
    setBusyExam(true)
    setError('')
    try {
      await examsApi.create(examForm)
      setSuccess('Exam created successfully.')
      setExamForm(examInitial)
      load()
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusyExam(false)
    }
  }

  const createScore = async (event) => {
    event.preventDefault()
    setBusyScore(true)
    setError('')
    try {
      await scoresApi.create({
        studentId: Number(scoreForm.studentId),
        examId: Number(scoreForm.examId),
        score: Number(scoreForm.score),
      })
      setSuccess('Score added successfully.')
      setScoreForm(scoreInitial)
      load()
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusyScore(false)
    }
  }

  if (status === 'loading') {
    return <StateView state="loading" title="Loading exam center" description="Fetching exams and score data..." />
  }

  if (status === 'error') {
    return <StateView state="error" title="Unable to load exams" description={error} actionLabel="Retry" onAction={load} />
  }

  return (
    <>
      <PageHeader title="Exams" subtitle="Create exams and attach student scores." />

      {success ? <p className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p> : null}
      {error ? <p className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

      <div className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <h3 className="mb-3 text-base font-semibold">Add exam</h3>
          <form className="grid grid-cols-1 gap-3 md:grid-cols-2" onSubmit={createExam}>
            <InputField label="Title" value={examForm.title} onChange={(e) => setExamForm((prev) => ({ ...prev, title: e.target.value }))} required disabled={busyExam} />
            <InputField label="Subject" value={examForm.subject} onChange={(e) => setExamForm((prev) => ({ ...prev, subject: e.target.value }))} required disabled={busyExam} />
            <InputField label="Class" value={examForm.className} onChange={(e) => setExamForm((prev) => ({ ...prev, className: e.target.value }))} required disabled={busyExam} />
            <InputField label="Exam date" type="date" value={examForm.examDate} onChange={(e) => setExamForm((prev) => ({ ...prev, examDate: e.target.value }))} required disabled={busyExam} />
            <InputField label="Max score" type="number" min={1} value={examForm.maxScore} onChange={(e) => setExamForm((prev) => ({ ...prev, maxScore: Number(e.target.value) }))} required disabled={busyExam} />
            <div className="md:col-span-2">
              <Button type="submit" busy={busyExam}>
                Save exam
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <h3 className="mb-3 text-base font-semibold">Add score</h3>
          {!students.length || !exams.length ? (
            <StateView state="success" title="Need data first" description="Create at least one student and exam before adding scores." />
          ) : (
            <form className="grid grid-cols-1 gap-3" onSubmit={createScore}>
              <SelectField label="Student" value={scoreForm.studentId} onChange={(e) => setScoreForm((prev) => ({ ...prev, studentId: e.target.value }))} required disabled={busyScore}>
                <option value="">Select student</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.fullName}
                  </option>
                ))}
              </SelectField>
              <SelectField label="Exam" value={scoreForm.examId} onChange={(e) => setScoreForm((prev) => ({ ...prev, examId: e.target.value }))} required disabled={busyScore}>
                <option value="">Select exam</option>
                {exams.map((exam) => (
                  <option key={exam.id} value={exam.id}>
                    {exam.title} ({exam.className})
                  </option>
                ))}
              </SelectField>
              <InputField label="Score" type="number" min={0} value={scoreForm.score} onChange={(e) => setScoreForm((prev) => ({ ...prev, score: e.target.value }))} required disabled={busyScore} />
              <Button type="submit" busy={busyScore}>
                Save score
              </Button>
            </form>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <h3 className="mb-3 text-base font-semibold">Exam list</h3>
          {!exams.length ? (
            <StateView state="success" title="No exams yet" description="Use the form above to create your first exam." />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-3 py-2">Title</th>
                    <th className="px-3 py-2">Class</th>
                    <th className="px-3 py-2">Date</th>
                    <th className="px-3 py-2">Max</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {exams.map((exam) => (
                    <tr key={exam.id}>
                      <td className="px-3 py-2">
                        <p className="font-medium text-slate-900">{exam.title}</p>
                        <p className="data-cell-muted">{exam.subject}</p>
                      </td>
                      <td className="px-3 py-2">{exam.className}</td>
                      <td className="px-3 py-2">{formatDate(exam.examDate)}</td>
                      <td className="px-3 py-2">{exam.maxScore}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card>
          <h3 className="mb-3 text-base font-semibold">Recent scores</h3>
          {!scores.length ? (
            <StateView state="success" title="No scores yet" description="Add student exam scores to populate this section." />
          ) : (
            <ul className="space-y-2 text-sm">
              {scores.slice(0, 10).map((score) => (
                <li key={score.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2">
                  <div>
                    <p className="font-medium text-slate-900">{score.studentName}</p>
                    <p className="data-cell-muted">{score.examTitle}</p>
                  </div>
                  <Badge value={score.score >= 60 ? 'active' : 'at-risk'} className="normal-case" />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  )
}
