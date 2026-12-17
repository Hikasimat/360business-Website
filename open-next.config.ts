import { defineCloudflareConfig } from '@opennextjs/cloudflare';

export default defineCloudflareConfig({
  // Default Cloudflare Workers configuration.
  // To enable persistent ISR/Data caching across edge regions, configure an R2 bucket
  // binding in wrangler.jsonc and pass `incrementalCache: r2IncrementalCache`.
});
