// OpenNext configuration for Cloudflare.
// https://opennext.js.org/cloudflare/caching
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";
import doShardedTagCache from "@opennextjs/cloudflare/overrides/tag-cache/do-sharded-tag-cache";

export default defineCloudflareConfig({
	// Cached pages and data (binding NEXT_INC_CACHE_R2_BUCKET).
	incrementalCache: r2IncrementalCache,
	// Regenerates pages in the background when their hour is up. Uses the
	// NEXT_CACHE_DO_QUEUE Durable Object, which calls the Worker through WORKER_SELF_REFERENCE.
	queue: doQueue,
	// Records cache tags expired by admin edits (updateTag), so the change is visible
	// everywhere right away. Uses the NEXT_TAG_CACHE_DO_SHARDED Durable Object.
	tagCache: doShardedTagCache({ baseShardSize: 4 }),
});
