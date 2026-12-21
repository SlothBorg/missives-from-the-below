import type { CollectionEntry } from "astro:content";
import { SITE_DESCRIPTION, IS_PROD } from "../consts";

export type Post = CollectionEntry<"blog" | "setting">;

export function getPostUrl(post: Post): string {
  return `/${post.collection}/${post.id}/`;
}

export function getDescription(entry: Post): string {
  const description = entry.collection === "blog" ? entry.data.description : undefined;
  return description || excerpt(entry.body) || SITE_DESCRIPTION;
}

export function settingSection(post: Post): string {
  const parts = post.id.split("/");
  if (parts.length < 2) return "";
  return parts[0].replace(/-/g, " ").replace(/\b\p{L}/gu, (c) => c.toUpperCase());
}

export function excerpt(markdown = "", length = 157): string {
  const plainText = markdown
    .replace(/```[\s\S]*?```/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/!?(\[[^\]]*\])\([^)]*\)/g, "$1")
    .replace(/[*_~`>#|]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!plainText) return "";
  return plainText.length > length ? `${plainText.slice(0, length - 1).trimEnd()}…` : plainText;
}

export function isPublished(post: Post): boolean {
  const isDraft = post.collection === "blog" && post.data.draft;
  if (IS_PROD && isDraft) return false;
  return post.data.pubDate <= new Date();
}

export function postDate(post: Post): Date {
  return post.data.updatedDate ?? post.data.pubDate;
}

export function tagPath(tag: string, collection: Post["collection"] = "blog"): string {
  const base = collection === "setting" ? "/setting/tags/" : "/tags/";
  return `${base}${encodeURIComponent(tag)}/`;
}
