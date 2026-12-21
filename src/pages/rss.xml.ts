import type { APIRoute } from "astro";
import { buildFeed } from "../lib/feed";

export const GET = ((context) => buildFeed(context, "blog")) satisfies APIRoute;
