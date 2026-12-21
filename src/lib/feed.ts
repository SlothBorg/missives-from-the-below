import type { APIContext } from "astro";
import rss from "@astrojs/rss";
import { getCollection, render } from "astro:content";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import mdxRenderer from "@astrojs/mdx/server.js";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "../consts";
import { getDescription, getPostUrl, isPublished, postDate, settingSection, type Post } from "./content";

const FEEDS = {
  blog: { title: SITE_TITLE, description: SITE_DESCRIPTION },
  setting: { title: `${SITE_TITLE} · Setting`, description: `Setting posts from ${SITE_TITLE}.` },
} satisfies Record<Post["collection"], { title: string; description: string }>;

// Builds the RSS feed for one collection, with full post content.
export async function buildFeed(context: APIContext, collection: Post["collection"]) {
  const posts = (await getCollection(collection))
    .filter(isPublished)
    .sort((b, a) => postDate(a).valueOf() - postDate(b).valueOf());

  const site = context.site ?? SITE_URL;
  const container = await AstroContainer.create();
  container.addServerRenderer({ name: "astro:jsx", renderer: mdxRenderer });

  return rss({
    ...FEEDS[collection],
    site,
    trailingSlash: true,
    items: await Promise.all(
      posts.map(async (post: Post) => {
        const { Content } = await render(post);
        const html = await container.renderToString(Content, {
          request: new Request(new URL(getPostUrl(post), site)),
        });
        const section = post.collection === "setting" ? settingSection(post) : "";

        return {
          title: post.data.title,
          description: getDescription(post),
          pubDate: postDate(post),
          categories: section ? [section, ...post.data.tags] : post.data.tags,
          content: section ? `<p><em>${section}</em></p>${html}` : html,
          link: getPostUrl(post),
        };
      }),
    ),
  });
}
