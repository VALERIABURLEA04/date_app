import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'PAD-dateAplication');
const output = join(root, 'docs');

const view = readFileSync(join(source, 'Views', 'Home', 'Index.cshtml'), 'utf8');
const body = view.replace(/^\s*@\{[^\n]*\}\r?\n/, '').replaceAll('src="/images/', 'src="./images/').replace('href="/" data-go="welcome"', 'href="./" data-go="welcome"');
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#fffafc">
  <title>Make a date invitation · Only Us</title>
  <link rel="stylesheet" href="./css/site.css">
  <script>window.ONLY_US_STATIC_DEMO = true;</script>
  <script src="./js/site.js" defer></script>
</head>
<body>
${body}
</body>
</html>
`;

mkdirSync(join(output, 'css'), { recursive: true });
mkdirSync(join(output, 'js'), { recursive: true });
mkdirSync(join(output, 'images'), { recursive: true });
writeFileSync(join(output, 'index.html'), html, 'utf8');
writeFileSync(join(output, '.nojekyll'), '', 'utf8');
copyFileSync(join(source, 'wwwroot', 'css', 'site.css'), join(output, 'css', 'site.css'));
const script = readFileSync(join(source, 'wwwroot', 'js', 'site.js'), 'utf8').replaceAll("'/images/", "'./images/");
writeFileSync(join(output, 'js', 'site.js'), script, 'utf8');
for (const filename of readdirSync(join(source, 'wwwroot', 'images'))) {
  if (filename.endsWith('.svg')) copyFileSync(join(source, 'wwwroot', 'images', filename), join(output, 'images', filename));
}
console.log('GitHub Pages files generated in docs/');
