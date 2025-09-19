import { PLUGIN_NAME } from '../constants';

export interface Config {
  // Add any configuration options for your plugin here in the future
  enabled?: boolean;
}

type GetConfigFunction = () => Promise<Config>;

const getConfig: GetConfigFunction = async () => await strapi.config.get(`plugin::${PLUGIN_NAME}`);

export { getConfig };