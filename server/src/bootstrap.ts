import type { Core } from '@strapi/strapi';

const bootstrap = ({ strapi }: { strapi: Core.Strapi }) => {
  // Bootstrap phase - runs after Strapi has finished loading
  strapi.log.info('Keyword Management plugin bootstrap completed');
};

export default bootstrap;
