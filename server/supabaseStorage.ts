
import { supabase } from './supabase';

export const supabaseStorage = {
  // إضافة مستخدم جديد
  async createUser(userData: { id: string; username: string; email?: string }) {
    const { data, error } = await supabase
      .from('users')
      .insert([userData])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // الحصول على مستخدم
  async getUser(userId: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (error) throw error;
    return data;
  },

  // إنشاء مجموعة دراسية
  async createStudySet(studySetData: any) {
    const { data, error } = await supabase
      .from('study_sets')
      .insert([studySetData])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // الحصول على المجموعات الدراسية للمستخدم
  async getStudySetsByUser(userId: string) {
    const { data, error } = await supabase
      .from('study_sets')
      .select('*')
      .eq('userId', userId)
      .order('createdAt', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  // الحصول على مجموعة دراسية مع البطاقات التعليمية
  async getStudySetWithFlashcards(studySetId: string) {
    const { data: studySet, error: studySetError } = await supabase
      .from('study_sets')
      .select('*')
      .eq('id', studySetId)
      .single();
    
    if (studySetError) throw studySetError;

    const { data: flashcards, error: flashcardsError } = await supabase
      .from('flashcards')
      .select('*')
      .eq('studySetId', studySetId);
    
    if (flashcardsError) throw flashcardsError;

    return {
      ...studySet,
      flashcards
    };
  },

  // إنشاء بطاقات تعليمية
  async createFlashcards(flashcardsData: any[]) {
    const { data, error } = await supabase
      .from('flashcards')
      .insert(flashcardsData)
      .select();
    
    if (error) throw error;
    return data;
  },

  // الحصول على البطاقات التعليمية حسب المجموعة
  async getFlashcardsByStudySet(studySetId: string) {
    const { data, error } = await supabase
      .from('flashcards')
      .select('*')
      .eq('studySetId', studySetId);
    
    if (error) throw error;
    return data;
  },

  // حفظ رسالة محادثة
  async saveChatMessage(messageData: any) {
    const { data, error } = await supabase
      .from('chat_messages')
      .insert([messageData])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // الحصول على سجل المحادثة
  async getChatHistory(userId: string, limit: number = 50) {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('userId', userId)
      .order('createdAt', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    return data;
  }
};
