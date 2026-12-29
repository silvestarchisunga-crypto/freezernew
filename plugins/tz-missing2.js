const { cmd } = require('../command');
const config = require('../config');

cmd({pattern:"prefix",desc:"Prefix",category:"owner",filename:__filename},
async(conn,mek,m,{reply})=>reply(`⌨️ Prefix ya sasa: *${config.PREFIX||'.'}*`));

cmd({pattern:"broadcast",desc:"Broadcast groups",category:"owner",filename:__filename},
async(conn,mek,m,{reply,q,isOwner})=>{
if(!isOwner) return reply('❌ Owner tu.');
if(!q) return reply('Mfano: .broadcast Habari zenu');
const groups=Object.keys(await conn.groupFetchAllParticipating());
let ok=0;
for(const g of groups){try{await conn.sendMessage(g,{text:`📢 *BROADCAST*\n\n${q}`});ok++}catch{}}
reply(`✅ Imetumwa groups ${ok}/${groups.length}`)});

cmd({pattern:"shortlink",desc:"Short link",category:"tools",filename:__filename},
async(conn,mek,m,{reply,q})=>{
if(!/^https?:\/\//.test(q)) return reply('Mfano: .shortlink https://example.com');
try{const r=await fetch('https://is.gd/create.php?format=simple&url='+encodeURIComponent(q));
reply('🔗 '+(await r.text()))}catch(e){reply('❌ '+e.message)}});

cmd({pattern:"whois",desc:"Whois domain",category:"tools",filename:__filename},
async(conn,mek,m,{reply,q})=>{
if(!q) return reply('Mfano: .whois google.com');
try{const r=await fetch('https://rdap.org/domain/'+encodeURIComponent(q));const j=await r.json();
const ev=(j.events||[]).map(e=>`${e.eventAction}: ${e.eventDate.slice(0,10)}`).join('\n');
reply(`🌐 *${j.ldhName||q}*\nStatus: ${(j.status||[]).join(', ')}\n${ev}`)}catch(e){reply('❌ '+e.message)}});

cmd({pattern:"tempmail",desc:"Temp mail",category:"tools",filename:__filename},
async(conn,mek,m,{reply})=>{
try{const r=await fetch('https://www.1secmail.com/api/v1/?action=genRandomMailbox&count=1');const j=await r.json();
reply(`📧 Email ya muda:\n*${j[0]}*\nAngalia inbox: https://www.1secmail.com`)}catch(e){reply('❌ '+e.message)}});

cmd({pattern:"tts",desc:"Text to speech",category:"tools",filename:__filename},
async(conn,mek,m,{reply,q,from})=>{
if(!q) return reply('Mfano: .tts habari yako');
const url='https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=sw&q='+encodeURIComponent(q.slice(0,200));
await conn.sendMessage(from,{audio:{url},mimetype:'audio/mpeg',ptt:true})});

cmd({pattern:"ssweb",desc:"Screenshot web",category:"tools",filename:__filename},
async(conn,mek,m,{reply,q,from})=>{
if(!/^https?:\/\//.test(q)) return reply('Mfano: .ssweb https://google.com');
await conn.sendMessage(from,{image:{url:'https://image.thum.io/get/width/1280/'+q},caption:'📸 '+q})});

cmd({pattern:"apk",desc:"Search APK",category:"download",filename:__filename},
async(conn,mek,m,{reply,q})=>{
if(!q) return reply('Mfano: .apk whatsapp');
try{const r=await fetch('https://ws75.aptoide.com/api/7/apps/search/query='+encodeURIComponent(q)+'/limit=5');
const j=await r.json();const a=j.datalist.list;
reply('📱 *APK Results*\n'+a.map(x=>`• ${x.name} v${x.file.vername}\n${x.file.path}`).join('\n\n'))}catch(e){reply('❌ '+e.message)}});

cmd({pattern:"save",desc:"Save quoted media",category:"download",filename:__filename},
async(conn,mek,m,{reply,from,quoted})=>{
if(!quoted) return reply('Reply picha/video/status kisha .save');
try{const buf=await quoted.download();
const type=(quoted.mtype||'').includes('video')?'video':'image';
await conn.sendMessage(from,{[type]:buf,caption:'✅ Saved'})}catch(e){reply('❌ '+e.message)}});

cmd({pattern:"status",desc:"Download status",category:"download",filename:__filename},
async(conn,mek,m,{reply,from,quoted})=>{
if(!quoted) return reply('Reply status kisha .status');
try{const buf=await quoted.download();
const type=(quoted.mtype||'').includes('video')?'video':'image';
await conn.sendMessage(from,{[type]:buf,caption:'✅ Status saved'})}catch(e){reply('❌ '+e.message)}});

cmd({pattern:"tictactoe",desc:"TicTacToe",category:"fun",filename:__filename},
async(conn,mek,m,{reply})=>reply('🎮 *TicTacToe*\n⬜⬜⬜\n⬜❌⬜\n⬜⬜⬜\nChagua namba 1-9 kwa .ttt <namba>'));
