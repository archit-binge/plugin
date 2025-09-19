import type { Core } from '@strapi/strapi';
import { KEYWORD_MODEL } from '../utils/types';

export interface KeywordData {
  keyword: string;
  category?: string;
  description?: string;
  isActive?: boolean;
  priority?: 'low' | 'medium' | 'high';
  tags?: string[];
}

export interface KeywordQuery {
  search?: string;
  category?: string;
  isActive?: string;
  priority?: 'low' | 'medium' | 'high';
  limit?: string;
  start?: string;
}

const keywordController = ({ strapi }: { strapi: Core.Strapi }) => ({
  /**
   * Get all keywords with optional search and filter
   */
  async find(ctx: any) {
    try {
      const { query }: { query: KeywordQuery } = ctx;
      const { search, category, isActive, priority, limit = '25', start = '0' } = query;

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
        filters.isActive = { $eq: isActive === 'true' };
      }

      if (priority) {
        filters.priority = { $eq: priority };
      }

      // Fetch keywords with pagination
      const keywords = await strapi.entityService.findMany(KEYWORD_MODEL, {
        filters,
        sort: { createdAt: 'desc' },
        pagination: { 
          start: parseInt(start), 
          limit: parseInt(limit) 
        },
        populate: {},
      });

      // Get total count for pagination
      const total = await strapi.entityService.count(KEYWORD_MODEL, {
        filters,
      });

      ctx.body = {
        data: keywords,
        meta: {
          pagination: {
            start: parseInt(start),
            limit: parseInt(limit),
            total,
          },
        },
      };
    } catch (error) {
      strapi.log.error('Error fetching keywords:', error);
      ctx.throw(500, 'Internal server error while fetching keywords');
    }
  },

  /**
   * Get a single keyword by ID
   */
  async findOne(ctx: any) {
    try {
      const { id } = ctx.params;

      const keyword = await strapi.entityService.findOne(KEYWORD_MODEL, id, {
        populate: {},
      });

      if (!keyword) {
        return ctx.throw(404, 'Keyword not found');
      }

      ctx.body = { data: keyword };
    } catch (error) {
      strapi.log.error('Error fetching keyword:', error);
      if (error.status === 404) {
        ctx.throw(404, 'Keyword not found');
      }
      ctx.throw(500, 'Internal server error while fetching keyword');
    }
  },

  /**
   * Create a new keyword
   */
  async create(ctx: any) {
    try {
      const { body } = ctx.request;
      const { keyword, category, description, isActive = true, priority = 'medium', tags = [] }: KeywordData = body.data || body;

      // Validate required fields
      if (!keyword || keyword.trim().length === 0) {
        return ctx.throw(400, 'Keyword is required and cannot be empty');
      }

      // Check keyword length
      if (keyword.length > 200) {
        return ctx.throw(400, 'Keyword cannot exceed 200 characters');
      }

      // Check if keyword already exists
      const existingKeyword = await strapi.entityService.findMany(KEYWORD_MODEL, {
        filters: { keyword: { $eq: keyword.trim() } },
        pagination: { limit: 1 },
      });

      if (existingKeyword.length > 0) {
        return ctx.throw(400, 'Keyword already exists');
      }

      // Create the keyword
      const newKeyword = await strapi.entityService.create(KEYWORD_MODEL, {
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

      ctx.body = { data: newKeyword };
    } catch (error) {
      strapi.log.error('Error creating keyword:', error);
      if (error.status === 400) {
        ctx.throw(400, error.message);
      }
      ctx.throw(500, 'Internal server error while creating keyword');
    }
  },

  /**
   * Update an existing keyword
   */
  async update(ctx: any) {
    try {
      const { id } = ctx.params;
      const { body } = ctx.request;
      const { keyword, category, description, isActive, priority, tags }: KeywordData = body.data || body;

      // Check if keyword exists
      const existingKeyword = await strapi.entityService.findOne(KEYWORD_MODEL, id);
      if (!existingKeyword) {
        return ctx.throw(404, 'Keyword not found');
      }

      // Validate keyword if provided
      if (keyword !== undefined) {
        if (!keyword || keyword.trim().length === 0) {
          return ctx.throw(400, 'Keyword cannot be empty');
        }

        if (keyword.length > 200) {
          return ctx.throw(400, 'Keyword cannot exceed 200 characters');
        }

        // Check if new keyword already exists (excluding current)
        const duplicateKeyword = await strapi.entityService.findMany(KEYWORD_MODEL, {
          filters: { 
            keyword: { $eq: keyword.trim() },
            id: { $ne: id }
          },
          pagination: { limit: 1 },
        });

        if (duplicateKeyword.length > 0) {
          return ctx.throw(400, 'Keyword already exists');
        }
      }

      // Update the keyword
      const updatedKeyword = await strapi.entityService.update(KEYWORD_MODEL, id, {
        data: {
          ...(keyword !== undefined && { keyword: keyword.trim() }),
          ...(category !== undefined && { category: category?.trim() || null }),
          ...(description !== undefined && { description: description?.trim() || null }),
          ...(isActive !== undefined && { isActive }),
          ...(priority !== undefined && { priority }),
          ...(tags !== undefined && { tags: Array.isArray(tags) ? tags : [] }),
        } as any,
      });

      ctx.body = { data: updatedKeyword };
    } catch (error) {
      strapi.log.error('Error updating keyword:', error);
      if (error.status === 400 || error.status === 404) {
        ctx.throw(error.status, error.message);
      }
      ctx.throw(500, 'Internal server error while updating keyword');
    }
  },

  /**
   * Delete a keyword
   */
  async delete(ctx: any) {
    try {
      const { id } = ctx.params;

      // Check if keyword exists
      const existingKeyword = await strapi.entityService.findOne(KEYWORD_MODEL, id);
      if (!existingKeyword) {
        return ctx.throw(404, 'Keyword not found');
      }

      // Delete the keyword
      await strapi.entityService.delete(KEYWORD_MODEL, id);

      ctx.body = { data: { id } };
    } catch (error) {
      strapi.log.error('Error deleting keyword:', error);
      if (error.status === 404) {
        ctx.throw(404, 'Keyword not found');
      }
      ctx.throw(500, 'Internal server error while deleting keyword');
    }
  },

  /**
   * Bulk operations
   */
  async bulkDelete(ctx: any) {
    try {
      const { body } = ctx.request;
      const { ids } = body.data || body;

      if (!Array.isArray(ids) || ids.length === 0) {
        return ctx.throw(400, 'IDs array is required and cannot be empty');
      }

      const deletedCount = await Promise.all(
        ids.map(async (id: string) => {
          try {
            await strapi.entityService.delete(KEYWORD_MODEL, id);
            return true;
          } catch {
            return false;
          }
        })
      );

      const successCount = deletedCount.filter(Boolean).length;

      ctx.body = {
        data: {
          deleted: successCount,
          total: ids.length,
        },
      };
    } catch (error) {
      strapi.log.error('Error bulk deleting keywords:', error);
      if (error.status === 400) {
        ctx.throw(400, error.message);
      }
      ctx.throw(500, 'Internal server error while bulk deleting keywords');
    }
  },

  /**
   * Get keyword statistics
   */
  async getStats(ctx: any) {
    try {
      const total = await strapi.entityService.count(KEYWORD_MODEL);
      const active = await strapi.entityService.count(KEYWORD_MODEL, {
        filters: { isActive: { $eq: true } },
      });
      const inactive = total - active;

      // Get priority distribution
      const priorities = await Promise.all([
        strapi.entityService.count(KEYWORD_MODEL, {
          filters: { priority: { $eq: 'high' } },
        }),
        strapi.entityService.count(KEYWORD_MODEL, {
          filters: { priority: { $eq: 'medium' } },
        }),
        strapi.entityService.count(KEYWORD_MODEL, {
          filters: { priority: { $eq: 'low' } },
        }),
      ]);

      ctx.body = {
        data: {
          total,
          active,
          inactive,
          priorities: {
            high: priorities[0],
            medium: priorities[1],
            low: priorities[2],
          },
        },
      };
    } catch (error) {
      strapi.log.error('Error fetching keyword statistics:', error);
      ctx.throw(500, 'Internal server error while fetching statistics');
    }
  },
});

export default keywordController;
