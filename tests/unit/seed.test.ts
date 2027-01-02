import { describe, expect, it } from "vitest";
import { locales } from "@/i18n/config";
import { orgCategories, parseArticleBody } from "@/lib/content";
import { postSchema, REPLY_MAX } from "@/lib/space";
import { articles } from "@/scripts/seed/articles.mjs";
import { organizations, SAFE_PHONE } from "@/scripts/seed/organizations.mjs";
import { AUTHORS, posts } from "@/scripts/seed/posts.mjs";

const unique = (values: unknown[]) => new Set(values).size === values.length;

describe("seed content", () => {
  it("has posts the database and the composer would accept", () => {
    expect(unique(posts.map((p) => p.key))).toBe(true);
    for (const post of posts) {
      expect(postSchema.safeParse(post).success, post.key).toBe(true);
      for (const item of [post, ...post.replies]) expect(AUTHORS[item.by], post.key).toBeDefined();
      for (const reply of post.replies) {
        expect(locales, post.key).toContain(reply.lang);
        expect(reply.body.length, post.key).toBeLessThanOrEqual(REPLY_MAX);
      }
    }
    for (const lang of locales) expect(posts.some((p) => p.lang === lang)).toBe(true);
  });

  it("describes every service in three languages, with no phone number that could reach someone", () => {
    expect(unique(organizations.map((o) => o.key))).toBe(true);
    for (const org of organizations) {
      for (const lang of locales) expect(org.description[lang], `${org.key} ${lang}`).toBeTruthy();
      for (const category of org.categories) expect(orgCategories, org.key).toContain(category);
      if (org.phone) expect(org.phone, org.key).toMatch(SAFE_PHONE);
      if (org.website) expect(org.website, org.key).toBe("https://example.org");
    }
  });

  it("has every guide in three languages with the same structure", () => {
    expect(unique(articles.map((a) => a.slug))).toBe(true);
    for (const article of articles) {
      expect(article.slug).toMatch(/^[a-z0-9-]{2,80}$/);
      const shape = (lang: (typeof locales)[number]) => parseArticleBody(article.body[lang]).map((b) => b.type);
      for (const lang of locales) {
        expect(article.title[lang] && article.category[lang], `${article.slug} ${lang}`).toBeTruthy();
        expect(shape(lang), `${article.slug} ${lang}`).toEqual(shape("en"));
      }
    }
  });
});
