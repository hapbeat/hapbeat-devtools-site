// Source docs retain GitHub-compatible sibling .md links; the portal uses routes.
// The English copies (under en/docs/) link to the English routes.
export function rewriteUnrealDocLinks(markdown, { locale = 'ja' } = {}) {
  const base = locale === 'en' ? '/en/docs' : '/docs';
  return markdown.split(/(^```[^\n]*\n[\s\S]*?^```[^\n]*$|`[^`\n]+`)/gm)
    .map((part, i) => i % 2 ? part : part.replace(
      /(\]\()\.\/([a-z0-9-]+)\.md(#[^\s)]*)?(\))/gi,
      (_, open, slug, hash = '', close) => `${open}${base}/sdk-integration/unreal-sdk/${slug}/${hash}${close}`,
    )).join('');
}
