import { useState, useEffect } from 'react';
import { questionService } from '../services/question.service';

interface Question {
  number: number;
  text: string;
  scales: string[];
  keyed_direction: boolean;
}

export function useQuestions() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    try {
      setLoading(true);
      const data = await questionService.getAllQuestions();
      setQuestions(data);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const updateQuestion = async (questionNumber: number, questionText: string) => {
    try {
      await questionService.updateQuestion(questionNumber, questionText);
      await loadQuestions(); // Reload to get updated data
    } catch (err) {
      setError(err as Error);
      throw err;
    }
  };

  const validateAllQuestions = async () => {
    try {
      const result = await questionService.validateQuestions();
      return result;
    } catch (err) {
      setError(err as Error);
      throw err;
    }
  };

  return {
    questions,
    loading,
    error,
    updateQuestion,
    validateAllQuestions,
    reload: loadQuestions
  };
}
