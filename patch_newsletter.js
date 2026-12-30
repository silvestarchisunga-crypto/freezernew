const fs = require('fs');
const path = require('path');

const files = [
  'node_modules/@whiskeysockets/baileys/lib/Types/Newsletter.js',
  'node_modules/@whiskeysockets/baileys/lib/Types/Newsletter.d.ts'
];

for (const f of files) {
  const p = path.join(process.cwd(), f);
  if (!fs.existsSync(p)) continue;
  let s = fs.readFileSync(p, 'utf8');
  if (s.includes("xwa2_newsletter_follow = 'xwa2_newsletter_follow'")) {
    s = s.replace(/xwa2_newsletter_follow\s*=\s*'xwa2_newsletter_follow'/g, "xwa2_newsletter_follow = 'xwa2_newsletter_join_v2'");
    fs.writeFileSync(p, s);
    console.log('PATCHED:', f);
  } else {
    console.log('ALREADY_OR_NOT_FOUND:', f);
  }
}
