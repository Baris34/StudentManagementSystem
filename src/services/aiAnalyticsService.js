const { env } = require('../config/env');
const mockService = require('./aiAnalyticsMock');

let geminiService = null;

if (env.geminiApiKey) {
  geminiService = require('./aiAnalyticsGemini');
}

async function analyzeStudent(payload) {
  if (geminiService) {
    try {
      return await geminiService.analyzeStudent(payload);
    } catch (error) {
      const fallback = mockService.analyzeStudent(payload);
      return {
        ...fallback,
        model: `${fallback.model}-fallback`,
        fallbackReason: 'Gemini unavailable, returned mock insights'
      };
    }
  }

  return mockService.analyzeStudent(payload);
}

async function analyzeClass(payload) {
  if (geminiService) {
    try {
      return await geminiService.analyzeClass(payload);
    } catch (error) {
      const fallback = mockService.analyzeClass(payload);
      return {
        ...fallback,
        model: `${fallback.model}-fallback`,
        fallbackReason: 'Gemini unavailable, returned mock insights'
      };
    }
  }

  return mockService.analyzeClass(payload);
}

module.exports = {
  analyzeStudent,
  analyzeClass
};
