import { siteUrl } from "@/lib/site";

/** Production hostnames, all served by the same Worker. */
export const siteHostnames = [new URL(siteUrl).hostname, "whexy.com"];
