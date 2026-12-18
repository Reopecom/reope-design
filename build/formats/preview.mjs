// A component preview page that stands alone, as the artifact serves it: reope.css (with its fonts as data: URLs) and
// previews.js are inlined in place of the page's link and script tags, so it opens from any folder or URL.
export function standalonePreview(html, { css, script, font }) {
  const style = css.replace(/url\("fonts\/([^"]+)"\)/g, (_, f) => `url("data:font/woff2;base64,${font(f).toString('base64')}")`);
  const link = /<link rel="stylesheet" href="[^"]*reope\.css">/;
  const tag = /<script src="[^"]*previews\.js"><\/script>/;
  if (!link.test(html) || !tag.test(html)) throw new Error('a preview page must link reope.css and previews.js');
  return html
    .replace(link, () => `<style>\n${style}\n</style>`)
    .replace(tag, () => `<script>\n${script.replace(/<\/script/gi, '<\\/script')}\n</script>`);
}
