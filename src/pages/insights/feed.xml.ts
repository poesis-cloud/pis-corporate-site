/**
 * /insights/feed.xml — the articles of Insights as an Atom feed, the latest first, to follow them in a feed reader
 * (Clément Cazaud, 29 November 2026: Insights, a site of articles). Each entry: its title, its address, its date, its
 * author and its summary, as the article states them.
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getAuthor } from '../../data/authors';
import { articleHref, insightsLead, insightsPath, insightsTitle } from '../../data/insights.ts';

const escape = (text: string) => text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!);

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL('https://poesis.cloud');
  const posts = (await getCollection('insights')).sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.data.title.localeCompare(b.data.title));
  const updated = posts[0]?.data.date.toISOString() ?? new Date(0).toISOString();
  const entries = posts.map((post) => {
    const href = new URL(articleHref(post.id.replace(/\.md$/, '')), base).href;
    return [
      '  <entry>',
      `    <title>${escape(post.data.title)}</title>`,
      `    <link href="${href}"/>`,
      `    <id>${href}</id>`,
      `    <updated>${post.data.date.toISOString()}</updated>`,
      `    <published>${post.data.date.toISOString()}</published>`,
      `    <author><name>${escape(getAuthor(post.data.author).name)}</name></author>`,
      `    <summary>${escape(post.data.summary)}</summary>`,
      '  </entry>',
    ].join('\n');
  });
  const body = [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom">',
    `  <title>Poesis ${escape(insightsTitle)}</title>`,
    `  <subtitle>${escape(insightsLead)}</subtitle>`,
    `  <link href="${new URL(insightsPath, base).href}"/>`,
    `  <link rel="self" href="${new URL('/insights/feed.xml', base).href}"/>`,
    `  <id>${new URL(insightsPath, base).href}</id>`,
    `  <updated>${updated}</updated>`,
    ...entries,
    '</feed>',
    '',
  ].join('\n');
  return new Response(body, { headers: { 'content-type': 'application/atom+xml; charset=utf-8' } });
};
