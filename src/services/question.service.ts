import { supabase } from '../lib/supabase';

export const questionService = {
  async getAllQuestions() {
    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .order('number');

    if (error) throw error;
    return data;
  },

  async updateQuestion(questionNumber: number, questionText: string) {
    const { error } = await supabase
      .from('questions')
      .update({ 
        text: questionText
      })
      .eq('number', questionNumber);

    if (error) throw error;
  },

  async validateQuestions() {
    const { data, error } = await supabase
      .from('questions')
      .select('number, text')
      .order('number');

    if (error) throw error;

    const total = 567;
    // Pertanyaan dianggap belum diisi jika masih menggunakan template default
    // Template default dimulai dengan "Pertanyaan #" atau "Pertanyaan nomor"
    const filled = data.filter(q => {
      const text = q.text.trim();
      // Cek apakah masih template default
      const isTemplate = text.startsWith('Pertanyaan #') || 
                        text.startsWith('Pertanyaan nomor') ||
                        text === '';
      return !isTemplate;
    }).length;

    const missing = data
      .filter(q => {
        const text = q.text.trim();
        const isTemplate = text.startsWith('Pertanyaan #') || 
                          text.startsWith('Pertanyaan nomor') ||
                          text === '';
        return isTemplate;
      })
      .map(q => q.number);

    return {
      total,
      filled,
      missing
    };
  },

  async bulkUpdateQuestions(questions: Array<{ number: number; text: string }>) {
    // Update satu per satu karena struktur tabel
    for (const q of questions) {
      const { error } = await supabase
        .from('questions')
        .update({ text: q.text })
        .eq('number', q.number);
      
      if (error) throw error;
    }
  },

  async exportQuestions() {
    const { data, error } = await supabase
      .from('questions')
      .select('number, text, scales, keyed_direction')
      .order('number');

    if (error) throw error;
    return data;
  },

  async getQuestionsByScale(scaleCode: string) {
    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .contains('scales', [scaleCode])
      .order('number');

    if (error) throw error;
    return data;
  }
};
