// Build a portable, deterministic HTML file from the same engine as the CLI.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8').replace(/\r\n/g, '\n');
const hash = text => "'sha256-" + crypto.createHash('sha256').update(text).digest('base64') + "'";
const style = read('ui/style.css');
const sample = ['examples/store.lock', 'examples/host.json'].map(x => JSON.parse(read(x)));
const script = read('hostfit.js') + '\nconst demoData = ' +
  JSON.stringify(sample).replaceAll('<', '\\u003c') + ';\n' + read('ui/panel.js');
if (/<\/script/i.test(script) || /<\/style/i.test(style)) throw new Error('Unsafe closing tag in bundle');
const policy = "default-src 'none'; base-uri 'none'; form-action 'none'; connect-src 'none'; " +
  'style-src ' + hash(style) + '; script-src ' + hash(script);
const html = read('ui/layout.html')
  .replace('<!--POLICY-->', () => '<meta http-equiv="Content-Security-Policy" content="' + policy + '">')
  .replace('<!--STYLE-->', () => '<style>' + style + '</style>')
  .replace('<!--APP-->', () => '<script>' + script + '</script>');
const output = path.join(__dirname, 'index.html');
if (process.argv.includes('--check')) {
  if (read('index.html') !== html) {
    console.error('index.html is stale. Run node bundle.cjs before committing.');
    process.exitCode = 1;
  }
} else {
  fs.writeFileSync(output, html);
  console.log('Wrote index.html (' + Buffer.byteLength(html) + ' bytes)');
}
