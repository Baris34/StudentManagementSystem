function trendFromScores(scores) {
  if (!scores.length) {
    return { direction: 'insufficient-data', delta: 0 };
  }

  if (scores.length === 1) {
    return { direction: 'stable', delta: 0 };
  }

  const sorted = [...scores].sort((a, b) => new Date(a.examDate) - new Date(b.examDate));
  const first = sorted[0].percent;
  const last = sorted[sorted.length - 1].percent;
  const delta = Number((last - first).toFixed(2));

  if (delta > 5) return { direction: 'improving', delta };
  if (delta < -5) return { direction: 'declining', delta };
  return { direction: 'stable', delta };
}

function analyzeStudent({ student, scoreBreakdown }) {
  const riskFactors = [];

  if (student.attendanceRate < 75) {
    riskFactors.push({ code: 'LOW_ATTENDANCE', severity: 'high', value: student.attendanceRate });
  }

  if (student.averageScore < 60) {
    riskFactors.push({ code: 'LOW_AVERAGE', severity: 'high', value: student.averageScore });
  }

  const trend = trendFromScores(scoreBreakdown);
  if (trend.direction === 'declining') {
    riskFactors.push({ code: 'DECLINING_TREND', severity: 'medium', value: trend.delta });
  }

  const recommendations = [];
  if (riskFactors.find((r) => r.code === 'LOW_AVERAGE')) {
    recommendations.push('Schedule weekly tutoring focused on low-score subjects.');
  }
  if (riskFactors.find((r) => r.code === 'LOW_ATTENDANCE')) {
    recommendations.push('Initiate guardian follow-up to improve attendance consistency.');
  }
  if (!recommendations.length) {
    recommendations.push('Maintain current support plan and monitor upcoming exam results.');
  }

  const weakSubjects = scoreBreakdown
    .filter((item) => item.percent < 65)
    .map((item) => item.subject);

  const recommendedStudyFocus = [...new Set(weakSubjects)].slice(0, 3);

  let performanceSummary = `${student.fullName} maintains a ${student.averageScore}% average with ${student.attendanceRate}% attendance.`;
  if (riskFactors.length) {
    performanceSummary = `${student.fullName} is showing risk indicators driven by attendance/score patterns. Current average is ${student.averageScore}% and attendance is ${student.attendanceRate}%.`;
  }

  const suggestedActionPlan = [
    'Review exam-level performance with the student and set 2-week measurable goals.',
    'Coordinate guardian and teacher check-ins to monitor attendance and assignment completion.',
    'Reassess progress after the next exam and adjust intervention intensity.'
  ];

  return {
    model: 'mock-ai-v1',
    riskLevel: riskFactors.some((r) => r.severity === 'high') ? 'high' : 'low',
    trend,
    riskFactors,
    recommendations,
    performanceSummary,
    suggestedActionPlan,
    recommendedStudyFocus,
    generatedAt: new Date().toISOString()
  };
}

function analyzeClass({ className, students, classAverage, atRiskCount, subjectPerformance = [] }) {
  const topPerformers = [...students]
    .sort((a, b) => b.averageScore - a.averageScore)
    .slice(0, 3)
    .map((s) => ({ id: s.id, fullName: s.fullName, averageScore: s.averageScore }));

  const attentionNeeded = students
    .filter((s) => s.status === 'at-risk')
    .slice(0, 5)
    .map((s) => ({ id: s.id, fullName: s.fullName, averageScore: s.averageScore, attendanceRate: s.attendanceRate }));

  const insights = [];
  if (atRiskCount > 0) {
    insights.push(`${atRiskCount} students are currently at risk in ${className}.`);
  }
  if (classAverage < 65) {
    insights.push('Class average is below target; consider reinforcement sessions before next exam.');
  } else {
    insights.push('Class average is healthy overall; continue differentiated support.');
  }

  const weakTopics = subjectPerformance
    .filter((item) => item.averagePercent < 65)
    .sort((a, b) => a.averagePercent - b.averagePercent)
    .map((item) => ({
      subject: item.subject,
      averagePercent: item.averagePercent
    }));

  const improvementRecommendations = [
    'Run focused remediation workshops for weak topics before the next exam cycle.',
    'Introduce bi-weekly mini-assessments to catch early regression signals.',
    'Pair at-risk students with top performers for structured peer support.'
  ];

  const classPerformanceSummary =
    atRiskCount > 0
      ? `${className} has a ${classAverage}% class average with ${atRiskCount} students needing close support.`
      : `${className} has a healthy ${classAverage}% class average with no immediate risk flags.`;

  return {
    model: 'mock-ai-v1',
    className,
    classAverage,
    atRiskCount,
    topPerformers,
    attentionNeeded,
    classPerformanceSummary,
    weakTopics,
    studentsNeedingSupport: attentionNeeded,
    improvementRecommendations,
    insights,
    generatedAt: new Date().toISOString()
  };
}

module.exports = {
  analyzeStudent,
  analyzeClass
};
