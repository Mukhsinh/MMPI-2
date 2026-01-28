import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as fc from 'fast-check';
import {
  getHelpArticles,
  getHelpArticlesByCategory,
  searchHelpArticles,
  trackArticleView,
  createHelpArticle,
  updateHelpArticle,
  deleteHelpArticle,
  getHelpCategories,
} from '../../services/help.service';
import { supabase } from '../../lib/supabase';
import { generateHelpArticle } from '../../test/generators';

/**
 * Property-Based Tests for Help Center
 * Feature: help-center
 */

describe('Help Center Properties', () => {
  let testArticleIds: string[] = [];
  let testCategoryId: string | null = null;

  beforeAll(async () => {
    // Get a test category
    const { data: categories } = await supabase
      .from('help_categories')
      .select('id')
      .limit(1);
    
    if (categories && categories.length > 0) {
      testCategoryId = categories[0].id;
    }
  });

  afterAll(async () => {
    // Cleanup test articles
    for (const id of testArticleIds) {
      await supabase.from('help_articles').delete().eq('id', id);
    }
  });

  /**
   * Property 72: Help search returns relevant results
   * For any search query, all returned articles should contain the query term
   * in their title, content, or tags
   * Validates: Requirements 16.2
   */
  it('Property 72: Help search returns relevant results', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 3, maxLength: 20 }),
        async (query) => {
          // Create test articles with known content
          const article1 = await generateHelpArticle(testCategoryId || undefined);
          const article2 = await generateHelpArticle(testCategoryId || undefined);
          testArticleIds.push(article1.id, article2.id);

          // Update one article to contain the query
          await updateHelpArticle(article1.id, {
            title: `Article about ${query}`,
            content: `This article discusses ${query} in detail`,
          });

          // Search for the query
          const results = await searchHelpArticles(query);

          // All results should contain the query in title, content, or tags
          const allRelevant = results.every((article) => {
            const titleMatch = article.title.toLowerCase().includes(query.toLowerCase());
            const contentMatch = article.content.toLowerCase().includes(query.toLowerCase());
            const tagsMatch = article.tags?.some((tag) =>
              tag.toLowerCase().includes(query.toLowerCase())
            );
            return titleMatch || contentMatch || tagsMatch;
          });

          expect(allRelevant).toBe(true);

          // Cleanup
          await deleteHelpArticle(article1.id);
          await deleteHelpArticle(article2.id);
          testArticleIds = testArticleIds.filter(
            (id) => id !== article1.id && id !== article2.id
          );
        }
      ),
      { numRuns: 10 }
    );
  });

  /**
   * Property 73: Help article views are tracked
   * For any article, when a view is tracked, the view count should increase
   * Validates: Requirements 16.6, 16.7
   */
  it('Property 73: Help article views are tracked', async () => {
    await fc.assert(
      fc.asyncProperty(fc.integer({ min: 1, max: 5 }), async (viewCount) => {
        // Create a test article
        const article = await generateHelpArticle(testCategoryId || undefined);
        testArticleIds.push(article.id);

        const initialViewCount = article.view_count;

        // Track multiple views
        for (let i = 0; i < viewCount; i++) {
          await trackArticleView(article.id);
        }

        // Get updated article
        const { data: updatedArticle } = await supabase
          .from('help_articles')
          .select('view_count')
          .eq('id', article.id)
          .single();

        // View count should have increased by the number of views tracked
        expect(updatedArticle?.view_count).toBe(initialViewCount + viewCount);

        // Cleanup
        await deleteHelpArticle(article.id);
        testArticleIds = testArticleIds.filter((id) => id !== article.id);
      }),
      { numRuns: 10 }
    );
  });

  /**
   * Property 74: Help content CRUD operations work
   * For any article data, creating, reading, updating, and deleting should work correctly
   * Validates: Requirements 16.6, 16.7
   */
  it('Property 74: Help content CRUD operations work', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          title: fc.string({ minLength: 5, maxLength: 100 }),
          content: fc.string({ minLength: 20, maxLength: 500 }),
          summary: fc.string({ minLength: 10, maxLength: 100 }),
          tags: fc.array(fc.string({ minLength: 2, maxLength: 15 }), {
            minLength: 1,
            maxLength: 3,
          }),
        }),
        async (articleData) => {
          if (!testCategoryId) {
            // Skip if no category available
            return true;
          }

          const slug = articleData.title
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .trim() + `-${Date.now()}`;

          // CREATE: Create article
          const created = await createHelpArticle({
            category_id: testCategoryId,
            title: articleData.title,
            slug: slug,
            content: articleData.content,
            summary: articleData.summary,
            tags: articleData.tags,
            is_published: true,
          });
          testArticleIds.push(created.id);

          // READ: Verify created article
          expect(created.title).toBe(articleData.title);
          expect(created.content).toBe(articleData.content);
          expect(created.summary).toBe(articleData.summary);
          expect(created.tags).toEqual(articleData.tags);

          // UPDATE: Update article
          const newTitle = `Updated ${articleData.title}`;
          const updated = await updateHelpArticle(created.id, {
            title: newTitle,
          });

          expect(updated.title).toBe(newTitle);
          expect(updated.content).toBe(articleData.content); // Content unchanged

          // DELETE: Delete article
          await deleteHelpArticle(created.id);

          // Verify deletion
          const { data: deleted } = await supabase
            .from('help_articles')
            .select('*')
            .eq('id', created.id)
            .single();

          expect(deleted).toBeNull();

          testArticleIds = testArticleIds.filter((id) => id !== created.id);

          return true;
        }
      ),
      { numRuns: 10 }
    );
  });

  /**
   * Additional Property: Articles by category returns only articles from that category
   * For any category, getHelpArticlesByCategory should return only articles
   * belonging to that category
   */
  it('Additional Property: Articles by category returns only articles from that category', async () => {
    if (!testCategoryId) {
      // Skip if no category available
      return;
    }

    // Create test articles in the category
    const article1 = await generateHelpArticle(testCategoryId);
    const article2 = await generateHelpArticle(testCategoryId);
    testArticleIds.push(article1.id, article2.id);

    // Get articles by category
    const articles = await getHelpArticlesByCategory(testCategoryId);

    // All articles should belong to the specified category
    const allInCategory = articles.every(
      (article) => article.category_id === testCategoryId
    );

    expect(allInCategory).toBe(true);

    // Cleanup
    await deleteHelpArticle(article1.id);
    await deleteHelpArticle(article2.id);
    testArticleIds = testArticleIds.filter(
      (id) => id !== article1.id && id !== article2.id
    );
  });

  /**
   * Additional Property: Published articles are visible, unpublished are not
   * For any article, only published articles should be returned by public queries
   */
  it('Additional Property: Published articles are visible, unpublished are not', async () => {
    await fc.assert(
      fc.asyncProperty(fc.boolean(), async (isPublished) => {
        if (!testCategoryId) {
          return true;
        }

        const slug = `test-${Date.now()}-${Math.random().toString(36).substring(7)}`;

        // Create article with specific published status
        const article = await createHelpArticle({
          category_id: testCategoryId,
          title: `Test Article ${Date.now()}`,
          slug: slug,
          content: 'Test content',
          is_published: isPublished,
        });
        testArticleIds.push(article.id);

        // Get all published articles
        const publishedArticles = await getHelpArticles();

        // Check if article is in the list
        const isInList = publishedArticles.some((a) => a.id === article.id);

        // Article should be in list only if published
        expect(isInList).toBe(isPublished);

        // Cleanup
        await deleteHelpArticle(article.id);
        testArticleIds = testArticleIds.filter((id) => id !== article.id);

        return true;
      }),
      { numRuns: 10 }
    );
  });
});
