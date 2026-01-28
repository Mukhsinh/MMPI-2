import { supabase } from '../lib/supabase';

export interface HelpCategory {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface HelpArticle {
  id: string;
  category_id: string;
  title: string;
  slug: string;
  content: string;
  summary: string | null;
  tags: string[] | null;
  view_count: number;
  is_published: boolean;
  display_order: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  category?: HelpCategory;
}

export interface HelpArticleView {
  id: string;
  article_id: string;
  user_id: string | null;
  viewed_at: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  user_id: string | null;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  response: string | null;
  responded_by: string | null;
  responded_at: string | null;
  created_at: string;
}

/**
 * Get all help categories
 */
export async function getHelpCategories(): Promise<HelpCategory[]> {
  const { data, error } = await supabase
    .from('help_categories')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) throw error;
  return data || [];
}

/**
 * Get all published help articles
 */
export async function getHelpArticles(): Promise<HelpArticle[]> {
  const { data, error } = await supabase
    .from('help_articles')
    .select(`
      *,
      category:help_categories(*)
    `)
    .eq('is_published', true)
    .order('display_order', { ascending: true });

  if (error) throw error;
  return data || [];
}

/**
 * Get help articles by category
 */
export async function getHelpArticlesByCategory(categoryId: string): Promise<HelpArticle[]> {
  const { data, error } = await supabase
    .from('help_articles')
    .select(`
      *,
      category:help_categories(*)
    `)
    .eq('category_id', categoryId)
    .eq('is_published', true)
    .order('display_order', { ascending: true });

  if (error) throw error;
  return data || [];
}

/**
 * Get help article by slug
 */
export async function getHelpArticleBySlug(slug: string): Promise<HelpArticle | null> {
  const { data, error } = await supabase
    .from('help_articles')
    .select(`
      *,
      category:help_categories(*)
    `)
    .eq('slug', slug)
    .eq('is_published', true)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null; // Not found
    throw error;
  }
  return data;
}

/**
 * Search help articles
 */
export async function searchHelpArticles(query: string): Promise<HelpArticle[]> {
  if (!query.trim()) {
    return getHelpArticles();
  }

  const { data, error } = await supabase
    .from('help_articles')
    .select(`
      *,
      category:help_categories(*)
    `)
    .eq('is_published', true)
    .or(`title.ilike.%${query}%,content.ilike.%${query}%,tags.cs.{${query}}`)
    .order('view_count', { ascending: false })
    .limit(20);

  if (error) throw error;
  return data || [];
}

/**
 * Track article view
 */
export async function trackArticleView(articleId: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();

  const { error } = await supabase
    .from('help_article_views')
    .insert({
      article_id: articleId,
      user_id: user?.id || null,
    });

  if (error) throw error;
}

/**
 * Submit contact form
 */
export async function submitContactForm(data: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<ContactSubmission> {
  const { data: { user } } = await supabase.auth.getUser();

  const { data: submission, error } = await supabase
    .from('help_contact_submissions')
    .insert({
      ...data,
      user_id: user?.id || null,
    })
    .select()
    .single();

  if (error) throw error;
  return submission;
}

/**
 * Get all help articles (admin only)
 */
export async function getAllHelpArticles(): Promise<HelpArticle[]> {
  const { data, error } = await supabase
    .from('help_articles')
    .select(`
      *,
      category:help_categories(*)
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Create help article (admin only)
 */
export async function createHelpArticle(article: {
  category_id: string;
  title: string;
  slug: string;
  content: string;
  summary?: string;
  tags?: string[];
  is_published?: boolean;
  display_order?: number;
}): Promise<HelpArticle> {
  const { data: { user } } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('help_articles')
    .insert({
      ...article,
      created_by: user?.id,
    })
    .select(`
      *,
      category:help_categories(*)
    `)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Update help article (admin only)
 */
export async function updateHelpArticle(
  id: string,
  updates: Partial<Omit<HelpArticle, 'id' | 'created_at' | 'updated_at' | 'created_by'>>
): Promise<HelpArticle> {
  const { data, error } = await supabase
    .from('help_articles')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select(`
      *,
      category:help_categories(*)
    `)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Delete help article (admin only)
 */
export async function deleteHelpArticle(id: string): Promise<void> {
  const { error } = await supabase
    .from('help_articles')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

/**
 * Get contact submissions (admin only)
 */
export async function getContactSubmissions(): Promise<ContactSubmission[]> {
  const { data, error } = await supabase
    .from('help_contact_submissions')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Update contact submission status (admin only)
 */
export async function updateContactSubmissionStatus(
  id: string,
  status: ContactSubmission['status'],
  response?: string
): Promise<ContactSubmission> {
  const { data: { user } } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('help_contact_submissions')
    .update({
      status,
      response,
      responded_by: user?.id,
      responded_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}
