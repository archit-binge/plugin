import { Config } from '../utils/config';

export default {
  default: {
    enabled: true,
  },
  validator(config: Config) {
    // Add any validation logic here if needed
    if (config.enabled === undefined) {
      config.enabled = true;
    }
  },
};
