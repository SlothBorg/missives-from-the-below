import type { APIRoute } from "astro";
import rss from "@astrojs/rss";
import { getCollection, render } from "astro:content";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import mdxRenderer from "@astrojs/mdx/server.js";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "../consts";
import { getDescription, getPostUrl, isPublished, postDate } from "../lib/content";

export const GET = (async (context) => {
  const posts = [...(await getCollection("blog")), ...(await getCollection("dungeon"))]
    .filter(isPublished)
    .sort((b, a) => postDate(a).valueOf() - postDate(b).valueOf());

  const site = context.site ?? SITE_URL;
  const container = await AstroContainer.create();
  container.addServerRenderer({ name: "astro:jsx", renderer: mdxRenderer });

  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site,
    trailingSlash: true,
    items: await Promise.all(
      posts.map(async (post) => {
        const { Content } = await render(post);
        const isDungeon = post.collection === "dungeon";
        const html = await container.renderToString(Content, {
          request: new Request(new URL(getPostUrl(post), site)),
        });

        return {
          title: isDungeon ? `[Dungeon] ${post.data.title}` : post.data.title,
          description: getDescription(post),
          pubDate: postDate(post),
          categories: isDungeon ? ["Dungeon", ...post.data.tags] : post.data.tags,
          content: isDungeon
            ? `<p><em>From the Dungeon · Level ${post.data.level}</em></p>${html}`
            : html,
          link: getPostUrl(post),
        };
      }),
    ),
  });
}) satisfies APIRoute;
