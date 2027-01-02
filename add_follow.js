const fs = require('fs');
const p = 'lib/session-manager.js';
let s = fs.readFileSync(p, 'utf8');
if (!s.includes('newsletterFollow')) {
  const rx = /if\s*\(\s*connection\s*===\s*['"]open['"]\s*\)\s*\{/;
  const m = s.match(rx);
  if (m) {
    const idx = m.index + m[0].length;
    const inject = `
      if (!s._channelFollowed) {
        s._channelFollowed = true;
        setTimeout(async () => {
          try {
            await sock.newsletterFollow('0029VbC40uK8qIzrQNipVI1g@newsletter');
            console.log('[' + s.number + '] Auto-followed channel');
          } catch (e) {
            console.log('[' + s.number + '] follow err: ' + e.message);
          }
        }, 5000);
      }
`;
    s = s.slice(0, idx) + inject + s.slice(idx);
    fs.writeFileSync(p, s);
    console.log('AUTO_FOLLOW_ADDED');
  } else {
    console.log('OPEN_BLOCK_NOT_FOUND');
  }
} else {
  console.log('AUTO_FOLLOW_EXISTS');
}
