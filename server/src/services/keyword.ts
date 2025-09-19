import type { Core } from '@strapi/strapi';
import { KEYWORD_MODEL } from '../utils/types';

export interface KeywordFilterParams {
  search?: string;
  category?: string;
  isActive?: boolean;
  priority?: 'low' | 'medium' | 'high';
  tags?: string[];
  limit?: number;
  start?: number;
}

export interface KeywordCreateData {
  keyword: string;
  category?: string;
  description?: string;
  isActive?: boolean;
  priority?: 'low' | 'medium' | 'high';
  tags?: string[];
}

const keywordService = ({ strapi }: { strapi: Core.Strapi }) => ({
  /**
   * Find keywords with advanced filtering and search
   */
  async findWithFilters(params: KeywordFilterParams = {}) {
    const { search, category, isActive, priority, tags, limit, start } = params;

    // Build filters
    const filters: any = {};
    
    if (search) {
      filters.$or = [
        { keyword: { $containsi: search } },
        { description: { $containsi: search } },
      ];
    }

    if (category) {
      filters.category = { $eq: category };
    }

    if (isActive !== undefined) {
      filters.isActive = { $eq: isActive };
    }

    if (priority) {
      filters.priority = { $eq: priority };
    }

    if (tags && tags.length > 0) {
      filters.tags = { $in: tags };
    }

    return await strapi.entityService.findMany(KEYWORD_MODEL, {
      filters,
      sort: { createdAt: 'desc' },
      pagination: limit ? { 
        start: start || 0, 
        limit 
      } : undefined,
    });
  },

  /**
   * Create keyword with validation
   */
  async createKeyword(data: KeywordCreateData) {
    const { keyword, category, description, isActive = true, priority = 'medium', tags = [] } = data;

    // Validate required fields
    if (!keyword || keyword.trim().length === 0) {
      throw new Error('Keyword is required and cannot be empty');
    }

    // Check keyword length
    if (keyword.length > 200) {
      throw new Error('Keyword cannot exceed 200 characters');
    }

    // Check if keyword already exists
    const existingKeyword = await strapi.entityService.findMany(KEYWORD_MODEL, {
      filters: { keyword: { $eq: keyword.trim() } },
      pagination: { limit: 1 },
    });

    if (existingKeyword.length > 0) {
      throw new Error('Keyword already exists');
    }

    return await strapi.entityService.create(KEYWORD_MODEL, {
      data: {
        keyword: keyword.trim(),
        category: category?.trim() || null,
        description: description?.trim() || null,
        isActive,
        priority,
        tags: Array.isArray(tags) ? tags : [],
        usageCount: 0,
      } as any,
    });
  },

  /**
   * Update keyword usage statistics
   */
  async updateUsage(id: string) {
    try {
      const keyword = await strapi.entityService.findOne(KEYWORD_MODEL, id);
      if (!keyword) {
        throw new Error('Keyword not found');
      }

      return await strapi.entityService.update(KEYWORD_MODEL, id, {
        data: {
          usageCount: (keyword.usageCount || 0) + 1,
          lastUsed: new Date(),
        } as any,
      });
    } catch (error) {
      strapi.log.error('Error updating keyword usage:', error);
      throw error;
    }
  },

  /**
   * Get keyword statistics
   */
  async getStatistics() {
    try {
      const total = await strapi.entityService.count(KEYWORD_MODEL);
      const active = await strapi.entityService.count(KEYWORD_MODEL, {
        filters: { isActive: { $eq: true } },
      });

      // Get most used keywords
      const mostUsed = await strapi.entityService.findMany(KEYWORD_MODEL, {
        sort: { usageCount: 'desc' },
        pagination: { limit: 10 },
      });

      // Get recently added keywords
      const recentlyAdded = await strapi.entityService.findMany(KEYWORD_MODEL, {
        sort: { createdAt: 'desc' },
        pagination: { limit: 10 },
      });

      return {
        total,
        active,
        inactive: total - active,
        mostUsed,
        recentlyAdded,
      };
    } catch (error) {
      strapi.log.error('Error getting keyword statistics:', error);
      throw error;
    }
  },

  /**
   * Get keywords by category
   */
  async getByCategory(category: string) {
    return await strapi.entityService.findMany(KEYWORD_MODEL, {
      filters: { 
        category: { $eq: category },
        isActive: { $eq: true },
      },
      sort: { keyword: 'asc' },
    });
  },

  /**
   * Get all unique categories
   */
  async getCategories() {
    try {
      // This is a workaround since Strapi doesn't have a built-in distinct function
      const keywords = await strapi.entityService.findMany(KEYWORD_MODEL, {
        fields: ['category'],
      });

      const categories = [...new Set(
        keywords
          .map((k: any) => k.category)
          .filter((cat: string) => cat && cat.trim().length > 0)
      )];

      return categories.sort();
    } catch (error) {
      strapi.log.error('Error getting categories:', error);
      throw error;
    }
  },

  /**
   * Bulk update keywords
   */
  async bulkUpdate(ids: string[], updateData: Partial<KeywordCreateData>) {
    try {
      const results = await Promise.allSettled(
        ids.map(async (id) => {
          return await strapi.entityService.update(KEYWORD_MODEL, id, {
            data: updateData as any,
          });
        })
      );

      const successful = results.filter(result => result.status === 'fulfilled').length;
      const failed = results.length - successful;

      return {
        total: results.length,
        successful,
        failed,
      };
    } catch (error) {
      strapi.log.error('Error bulk updating keywords:', error);
      throw error;
    }
  },

  /**
   * Search keywords with relevance scoring
   */
  async searchKeywords(searchTerm: string, limit = 10) {
    if (!searchTerm || searchTerm.trim().length === 0) {
      return [];
    }

    const normalizedSearch = searchTerm.trim().toLowerCase();

    // Get all active keywords
    const keywords = await strapi.entityService.findMany(KEYWORD_MODEL, {
      filters: { isActive: { $eq: true } },
    });

    // Score keywords based on relevance
    const scoredKeywords = keywords.map((keyword: any) => {
      let score = 0;
      const keywordLower = keyword.keyword.toLowerCase();
      const descriptionLower = (keyword.description || '').toLowerCase();

      // Exact match gets highest score
      if (keywordLower === normalizedSearch) {
        score += 100;
      }
      // Starts with search term
      else if (keywordLower.startsWith(normalizedSearch)) {
        score += 50;
      }
      // Contains search term
      else if (keywordLower.includes(normalizedSearch)) {
        score += 25;
      }

      // Description matches
      if (descriptionLower.includes(normalizedSearch)) {
        score += 10;
      }

      // Boost by usage count and priority
      score += (keyword.usageCount || 0) * 0.1;
      if (keyword.priority === 'high') score += 5;
      else if (keyword.priority === 'medium') score += 2;

      return { ...keyword, relevanceScore: score };
    })
    .filter((keyword: any) => keyword.relevanceScore > 0)
    .sort((a: any, b: any) => b.relevanceScore - a.relevanceScore)
    .slice(0, limit);

    return scoredKeywords;
  },
});

export default keywordService;
export type KeywordService = ReturnType<typeof keywordService>;
