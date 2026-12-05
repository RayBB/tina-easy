import type { Collection } from "tinacms";
import { onOff } from "./fields";

/**
 * Blog posts: one Markdown file per post. The blog list lives at /blog, each
 * post at /blog/<file name>, and an RSS feed at /blog/rss.xml.
 */
export interface PostsCollectionOptions {
  /** Folder of post files. Default "src/content/posts". */
  path?: string;
  /** Where the blog lives on the site. Default "/blog". */
  base?: string;
}

export const postsCollection = ({ path = "src/content/posts", base = "/blog" }: PostsCollectionOptions = {}): Collection => ({
  name: "post",
  label: "Blog posts",
  path,
  format: "md",
  ui: {
    allowedActions: { createNestedFolder: false },
    router: ({ document }) => `${base}/${document._sys.filename}`,
    filename: {
      slugify: (values) =>
        String(values?.title ?? "")
          .toLowerCase()
          .normalize("NFD")
          .replace(/[̀-ͯ]/g, "")
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, ""),
    },
  },
  defaultItem: () => ({ date: new Date().toISOString(), draft: true }),
  fields: [
    { type: "string", name: "title", label: "Title", isTitle: true, required: true, description: "Also used in the web address (“My first post” → /blog/my-first-post)." },
    { type: "datetime", name: "date", label: "Date", required: true, ui: { dateFormat: "D MMMM YYYY" } as any },
    onOff("draft", "Draft", "Drafts stay off the site and out of the RSS feed. Turn off to publish."),
    { type: "image", name: "cover", label: "Cover photo", description: "Shown at the top of the post and in post lists." },
    { type: "string", name: "alt", label: "Cover description (alt text)" },
    { type: "string", name: "summary", label: "Summary", ui: { component: "textarea" }, description: "One or two sentences for post lists, the RSS feed and Google." },
    { type: "string", name: "tags", label: "Tags", list: true },
    onOff("hideFromSearch", "Hide from search engines", "Keeps this post out of Google and the sitemap. It still shows on the blog and in the RSS feed."),
    { type: "rich-text", name: "body", label: "Post", isBody: true },
  ],
});
