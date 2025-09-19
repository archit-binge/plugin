import { KeywordService } from '../services/keyword';

const pluginId = 'keyword-management';

export type ServiceName = 'keyword';
export type ServiceType<T> = T extends 'keyword' ? 
  KeywordService
 : never;

export const KEYWORD_MODEL = `plugin::${pluginId}.keyword` as const;