import type { Core } from '@strapi/strapi';

const register = ({ strapi }: { strapi: Core.Strapi }) => {
  // Plugin registration phase
  // Here you can register any additional configurations, middlewares, or extensions
  strapi.log.info('Keyword Management plugin registered successfully');
};

export default register;
