const { cmd } = require('../command');
const config = require('../config');
const fs = require('fs');
const { execFile } = require('child_process');
const run = (a) => new Promise((res, rej) => execFile('ffmpeg', a, e => e ? rej(e) : res()));

cmd({pattern:"take",desc:"Take sticker",category:"sticker",filename:__filename},
async(conn,mek,m,{reply,from,quoted})=>{
if(!quoted) return reply('Reply sticker kisha .take');
try{const buf=await quoted.download();
await conn.sendMessage(from,{sticker:buf})}catch(e){reply('❌ '+e.message)}});

cmd({pattern:"tomp3",desc:"To mp3",category:"sticker",filename:__filename},
async(conn,mek,m,{reply,from,quoted})=>{
if(!quoted) return reply('Reply video/audio kisha .tomp3');
try{const buf=await quoted.download();
const i='/tmp/t'+Date.now(),o=i+'.mp3';fs.writeFileSync(i,buf);
await run(['-y','-i',i,'-vn','-codec:a','libmp3lame',o]);
await conn.sendMessage(from,{audio:fs.readFileSync(o),mimetype:'audio/mpeg'})}catch(e){reply('❌ '+e.message)}});

cmd({pattern:"hd",desc:"HD image",category:"sticker",filename:__filename},
async(conn,mek,m,{reply,from,quoted})=>{
if(!quoted) return reply('Reply picha kisha .hd');
try{const buf=await quoted.download();
const i='/tmp/h'+Date.now(),o=i+'.png';fs.writeFileSync(i,buf);
await run(['-y','-i',i,'-vf','scale=iw*2:ih*2:flags=lanczos,unsharp=5:5:1.0',o]);
await conn.sendMessage(from,{image:fs.readFileSync(o),caption:'✨ HD by SILVER MD'})}catch(e){reply('❌ '+e.message)}});

cmd({pattern:"tourl",desc:"Upload to url",category:"sticker",filename:__filename},
async(conn,mek,m,{reply,quoted})=>{
if(!quoted) return reply('Reply picha/video kisha .tourl');
try{const buf=await quoted.download();
const fd=new FormData();fd.append('reqtype','fileupload');
fd.append('fileToUpload',new Blob([buf]),'silvermd');
const r=await fetch('https://catbox.moe/user/api.php',{method:'POST',body:fd});
reply('🔗 '+(await r.text()))}catch(e){reply('❌ '+e.message)}});

cmd({pattern:"brat",desc:"Brat sticker",category:"sticker",filename:__filename},
async(conn,mek,m,{reply,from,q})=>{
if(!q) return reply('Mfano: .brat silver md');
try{const url='https://brat.caliphdev.com/api/brat?text='+encodeURIComponent(q);
const r=await fetch(url);const buf=Buffer.from(await r.arrayBuffer());
const i='/tmp/b'+Date.now()+'.png',o=i+'.webp';fs.writeFileSync(i,buf);
await run(['-y','-i',i,'-vf','scale=512:512','-vcodec','libwebp',o]);
await conn.sendMessage(from,{sticker:fs.readFileSync(o)})}catch(e){reply('❌ '+e.message)}});

cmd({pattern:"attp",desc:"Animated text sticker",category:"sticker",filename:__filename},
async(conn,mek,m,{reply,from,q})=>{
if(!q) return reply('Mfano: .attp habari');
try{const url='https://api.nexoracle.com/image/attp?text='+encodeURIComponent(q);
await conn.sendMessage(from,{sticker:{url}})}catch(e){reply('❌ '+e.message)}});

cmd({pattern:"qc",desc:"Quote sticker",category:"sticker",filename:__filename},
async(conn,mek,m,{reply,from,q,sender})=>{
const text=q||'SILVER MD';
try{const r=await fetch('https://bot.lyo.su/quote/generate',{method:'POST',
headers:{'Content-Type':'application/json'},
body:JSON.stringify({type:'quote',format:'png',backgroundColor:'#1b1429',width:512,height:768,scale:2,
messages:[{entities:[],avatar:true,from:{id:1,name:sender.split('@')[0],photo:{url:'https://i.imgur.com/9Qy5x8L.png'}},text,replyMessage:{}}]})});
const j=await r.json();const buf=Buffer.from(j.result.image,'base64');
const i='/tmp/q'+Date.now()+'.png',o=i+'.webp';fs.writeFileSync(i,buf);
await run(['-y','-i',i,'-vf','scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=black@0','-vcodec','libwebp',o]);
await conn.sendMessage(from,{sticker:fs.readFileSync(o)})}catch(e){reply('❌ '+e.message)}});

cmd({pattern:"removebg",desc:"Remove background",category:"sticker",filename:__filename},
async(conn,mek,m,{reply,from,quoted})=>{
if(!process.env.REMOVEBG_API_KEY) return reply('⚠️ RemoveBG haijawekwa API key bado. Weka REMOVEBG_API_KEY kwenye Render.');
if(!quoted) return reply('Reply picha kisha .removebg');
try{const buf=await quoted.download();
const fd=new FormData();fd.append('image_file',new Blob([buf]),'img.png');fd.append('size','auto');
const r=await fetch('https://api.remove.bg/v1.0/removebg',{method:'POST',
headers:{'X-Api-Key':process.env.REMOVEBG_API_KEY},body:fd});
if(!r.ok) throw new Error('RemoveBG '+r.status);
await conn.sendMessage(from,{image:Buffer.from(await r.arrayBuffer()),caption:'✂️ Background removed'})}catch(e){reply('❌ '+e.message)}});

cmd({pattern:"delpair",desc:"Delete pairing",category:"owner",filename:__filename},
async(conn,mek,m,{reply,q,sender})=>{
const owners=String(config.OWNER_NUMBER||'').split(',').map(x=>x.replace(/[^0-9]/g,''));
if(!owners.some(n=>sender.replace(/[^0-9]/g,'').endsWith(n))) return reply('❌ Owner mkuu tu.');
const num=q.replace(/[^0-9]/g,'');
if(!num) return reply('Mfano: .delpair 2557XXXXXXXX');
try{const manager=require('../lib/session-manager');
await manager.logout(num);reply(`🗑️ Session ${num} imefutwa.`)}catch(e){reply('❌ '+e.message)}});
