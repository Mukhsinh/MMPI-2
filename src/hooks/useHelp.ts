import { useState, useEffect } from 'react';
import {
  getHelpCategories,
  getHelpArticles,
  getHelpArticlesByCategory,
  getHelpArticleBySlug,
  searchHelpArticles,
  trackArticleView,
  submitContactForm,
  type HelpCategory,
  type HelpArticle,
  type ContactSubmission,
} from '../services/help.service';

export function useHelpCategories() {
  const [categories, setCategories] = useState<HelpCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await getHelpCategories();
      setCategories(data);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  return { categories, loading, error, refetch: loadCategories };
}

export function useHelpArticles(categoryId?: string) {
  const [articles, setArticles] = useState<HelpArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    loadArticles();
  }, [categoryId]);

  const loadArticles = async () => {
    try {
      setLoading(true);
      const data = categoryId
        ? await getHelpArticlesByCategory(categoryId)
        : await getHelpArticles();
      setArticles(data);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  return { articles, loading, error, refetch: loadArticles };
}

export function useHelpArticle(slug: string | undefined) {
  const [article, setArticle] = useState<HelpArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!slug) {
      setArticle(null);
      setLoading(false);
      return;
    }

    loadArticle();
  }, [slug]);

  const loadArticle = async () => {
    if (!slug) return;

    try {
      setLoading(true);
      const data = await getHelpArticleBySlug(slug);
      setArticle(data);
      setError(null);

      // Track view
      if (data) {
        await trackArticleView(data.id);
      }
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  return { article, loading, error, refetch: loadArticle };
}

export function useHelpSearch() {
  const [results, setResults] = useState<HelpArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const search = async (query: string) => {
    try {
      setLoading(true);
      const data = await searchHelpArticles(query);
      setResults(data);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  return { results, loading, error, search };
}

export function useContactForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [success, setSuccess] = useState(false);

  const submit = async (data: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<ContactSubmission | null> => {
    try {
      setLoading(true);
      setSuccess(false);
      const submission = await submitContactForm(data);
      setSuccess(true);
      setError(null);
      return submission;
    } catch (err) {
      setError(err as Error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { submit, loading, error, success };
}
