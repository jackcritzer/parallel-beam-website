import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export const redis = Redis.fromEnv();

export const contactRatelimit = new Ratelimit({
    redis,
    // 5 requests per 10 minutes per IP
    limiter: Ratelimit.slidingWindow(5, "10 m"),
    analytics: true,
    prefix: "pb:rl:contact",
});