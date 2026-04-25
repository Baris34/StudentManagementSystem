const { env } = require('../config/env');

function stripCodeBlock(text) {
  if (!text) return '';
  const trimmed = text.trim();
  if (!trimmed.startsWith('```')) return trimmed;

  return trimmed
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/, '')
    .trim();
}

function safeParseJson(text) {
  const raw = stripCodeBlock(text);
  return JSON.parse(raw);
}

async function callGemini(prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent?key=${env.geminiApiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json'
      },
      contents: [{ parts: [{ text: prompt }] }]
    })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Gemini request failed: ${response.status} ${text}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((item) => item.text).join('') || '';
  if (!text) {
    throw new Error('Gemini returned empty content');
  }

  return safeParseJson(text);
}

async function analyzeStudent({ student, scoreBreakdown }) {
  const prompt = [
    'You are an educational analytics assistant.',
    'Return ONLY valid JSON with the exact fields below and no additional text.',
    'Fields:',
    '{',
    '  "performanceSummary": string,',
    '  "riskLevel": "low" | "medium" | "high",',
    '  "trend": { "direction": "improving" | "declining" | "stable" | "insufficient-data", "delta": number },',
    '  "riskFactors": Array<{"code": string, "severity": "low" | "medium" | "high", "value": string | number}>,',
    '  "suggestedActionPlan": string[],',
    '  "recommendedStudyFocus": string[],',
    '  "recommendations": string[]',
    '}',
    'Student and score data:',
    JSON.stringify({ student, scoreBreakdown })
  ].join('\n');

  const result = await callGemini(prompt);

  return {
    model: env.geminiModel,
    performanceSummary: result.performanceSummary || `${student.fullName} performance reviewed.`,
    riskLevel: result.riskLevel || 'low',
    trend: result.trend || { direction: 'insufficient-data', delta: 0 },
    riskFactors: Array.isArray(result.riskFactors) ? result.riskFactors : [],
    suggestedActionPlan: Array.isArray(result.suggestedActionPlan) ? result.suggestedActionPlan : [],
    recommendedStudyFocus: Array.isArray(result.recommendedStudyFocus) ? result.recommendedStudyFocus : [],
    recommendations: Array.isArray(result.recommendations) ? result.recommendations : [],
    generatedAt: new Date().toISOString()
  };
}

async function analyzeClass({ className, students, classAverage, atRiskCount, subjectPerformance }) {
  const prompt = [
    'You are an educational analytics assistant.',
    'Return ONLY valid JSON with the exact fields below and no additional text.',
    'Fields:',
    '{',
    '  "classPerformanceSummary": string,',
    '  "weakTopics": Array<{"subject": string, "averagePercent": number}>,',
    '  "studentsNeedingSupport": Array<{"id": number, "fullName": string, "averageScore": number, "attendanceRate": number}>,',
    '  "improvementRecommendations": string[],',
    '  "insights": string[]',
    '}',
    'Class data:',
    JSON.stringify({ className, students, classAverage, atRiskCount, subjectPerformance })
  ].join('\n');

  const result = await callGemini(prompt);

  return {
    model: env.geminiModel,
    className,
    classAverage,
    atRiskCount,
    classPerformanceSummary: result.classPerformanceSummary || `${className} performance evaluated.`,
    weakTopics: Array.isArray(result.weakTopics) ? result.weakTopics : [],
    studentsNeedingSupport: Array.isArray(result.studentsNeedingSupport)
      ? result.studentsNeedingSupport
      : [],
    improvementRecommendations: Array.isArray(result.improvementRecommendations)
      ? result.improvementRecommendations
      : [],
    insights: Array.isArray(result.insights) ? result.insights : [],
    generatedAt: new Date().toISOString()
  };
}

module.exports = {
  analyzeStudent,
  analyzeClass
};
