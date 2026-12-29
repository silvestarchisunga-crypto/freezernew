const { cmd } = require('../command');
const config = require('../config');
const warns = new Map();

cmd({pattern:"alive",desc:"Bot alive",category:"main",filename:__filename},
async(conn,mek,m,{reply})=>reply(`✅ *${config.BOT_NAME||'SILVER MD'} iko hai*\n👑 Owner: ${config.OWNER_NAME}\n⏱️ Uptime: ${Math.floor(process.uptime()/60)} dakika`));

cmd({pattern:"speed",desc:"Speed",category:"main",filename:__filename},
async(conn,mek,m,{reply})=>{const t=Date.now();await reply('🏓');return reply(`🚀 Speed: ${Date.now()-t}ms`)});

cmd({pattern:"info",desc:"Bot info",category:"main",filename:__filename},
async(conn,mek,m,{reply,session})=>reply(`🤖 *${config.BOT_NAME||'SILVER MD'}*\n👑 ${config.OWNER_NAME}\n📱 Session: ${session.number}\n📢 https://whatsapp.com/channel/0029VbC40uK8qIzrQNipVI1g`));

cmd({pattern:"owner",desc:"Owner",category:"main",filename:__filename},
async(conn,mek,m,{reply,from})=>{const n=String(config.OWNER_NUMBER||'').split(',')[0];
await conn.sendMessage(from,{contacts:{displayName:config.OWNER_NAME,contacts:[{vcard:`BEGIN:VCARD\nVERSION:3.0\nFN:${config.OWNER_NAME}\nTEL;type=CELL;type=VOICE;waid=${n}:+${n}\nEND:VCARD`}]}})});

cmd({pattern:"donate",desc:"Donate",category:"main",filename:__filename},
async(conn,mek,m,{reply})=>reply(`❤️ *Support SILVER MD*\nM-Pesa: ${config.OWNER_NUMBER}\nJina: ${config.OWNER_NAME}\nAsante kwa support yako 🇹🇿`));

cmd({pattern:"del",desc:"Delete quoted",category:"group",filename:__filename},
async(conn,mek,m,{reply,from,quoted,isAdmins,isOwner,isBotAdmins})=>{
if(!quoted) return reply('Reply message unayotaka kufuta, kisha .del');
if(!isOwner&&!isAdmins) return reply('❌ Admin tu.');
try{await conn.sendMessage(from,{delete:quoted.key})}catch(e){reply('❌ '+e.message)}});

cmd({pattern:"edit",desc:"Edit quoted",category:"tools",filename:__filename},
async(conn,mek,m,{reply,from,quoted,q})=>{
if(!quoted||!q) return reply('Reply message yako kisha .edit maandishi mapya');
try{await conn.sendMessage(from,{text:q,edit:quoted.key})}catch(e){reply('❌ '+e.message)}});

cmd({pattern:"warn",desc:"Warn user",category:"group",filename:__filename},
async(conn,mek,m,{reply,from,quoted,isAdmins,isOwner})=>{
if(!quoted) return reply('Reply mtu kisha .warn');
if(!isOwner&&!isAdmins) return reply('❌ Admin tu.');
const k=from+quoted.sender;const n=(warns.get(k)||0)+1;warns.set(k,n);
reply(`⚠️ @${quoted.sender.split('@')[0]} warning ${n}/3`)});

cmd({pattern:"groupinfo",desc:"Group info",category:"group",filename:__filename},
async(conn,mek,m,{reply,isGroup,groupMetadata,groupAdmins})=>{
if(!isGroup) return reply('❌ Tumia group.');
reply(`👥 *${groupMetadata.subject}*\n👤 Members: ${groupMetadata.participants.length}\n👑 Admins: ${groupAdmins.length}\n📝 ${groupMetadata.desc||'Hakuna description'}`)});

cmd({pattern:"calc",desc:"Calculator",category:"tools",filename:__filename},
async(conn,mek,m,{reply,q})=>{
if(!/^[0-9+\-*/(). %]+$/.test(q)) return reply('Mfano: .calc 2500*4');
try{reply(`🧮 ${q} = ${Function('"use strict";return('+q+')')()}`)}catch{reply('❌ Hesabu si sahihi')}});

cmd({pattern:"fakta",desc:"Fakta",category:"fun",filename:__filename},
async(conn,mek,m,{reply})=>{const a=['Pweza ana mioyo mitatu.','Asali haiozi.','Ndizi ni berry, strawberry si berry.','Moyo wa samaki mkubwa wa blue ni mkubwa kama gari dogo.'];
reply('💡 '+a[Math.floor(Math.random()*a.length)])});

cmd({pattern:"suit",desc:"Suit",category:"fun",filename:__filename},
async(conn,mek,m,{reply,q})=>{const a=['jiwe','karatasi','mkasi'];const b=a[Math.floor(Math.random()*3)];
if(!a.includes(q.toLowerCase())) return reply('Chagua: .suit jiwe | karatasi | mkasi');
reply(`Wewe: ${q}\nBot: ${b}\n${q.toLowerCase()===b?'🤝 Sare':((q==='jiwe'&&b==='mkasi')||(q==='karatasi'&&b==='jiwe')||(q==='mkasi'&&b==='karatasi')?'🎉 Umeshinda':'😂 Bot imeshinda')}`)});

cmd({pattern:"weather",desc:"Weather",category:"tools",filename:__filename},
async(conn,mek,m,{reply,q})=>{const city=q||'Mbeya';
try{const r=await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1`);const j=await r.json();const c=j.current_condition[0];
reply(`🌤️ *${city}*\n🌡️ ${c.temp_C}°C, inahisi ${c.FeelsLikeC}°C\n☁️ ${c.weatherDesc[0].value}\n💧 Unyevu ${c.humidity}%`)}catch(e){reply('❌ '+e.message)}});

cmd({pattern:"currency",desc:"Currency",category:"tools",filename:__filename},
async(conn,mek,m,{reply,args})=>{const amt=parseFloat(args[0])||1;const from=(args[1]||'USD').toUpperCase();const to=(args[2]||'TZS').toUpperCase();
try{const r=await fetch(`https://api.frankfurter.app/latest?amount=${amt}&from=${from}&to=${to}`);const j=await r.json();
reply(`💱 ${amt} ${from} = ${j.rates[to]} ${to}`)}catch(e){reply('❌ Mfano: .currency 100 USD TZS')}});

cmd({pattern:"bible",desc:"Bible verse",category:"tools",filename:__filename},
async(conn,mek,m,{reply,q})=>{try{const r=await fetch(`https://bible-api.com/${encodeURIComponent(q||'john 3:16')}`);const j=await r.json();
reply(`📖 *${j.reference}*\n${j.text.trim()}`)}catch(e){reply('❌ Mfano: .bible psalms 23')}});

cmd({pattern:"quran",desc:"Quran verse",category:"tools",filename:__filename},
async(conn,mek,m,{reply,q})=>{try{const r=await fetch(`https://api.alquran.cloud/v1/ayah/${q||'2:255'}/en.asad`);const j=await r.json();
reply(`☪️ *${j.data.surah.englishName} ${j.data.numberInSurah}*\n${j.data.text}`)}catch(e){reply('❌ Mfano: .quran 2:255')}});

cmd({pattern:"botname",desc:"Bot name",category:"owner",filename:__filename},
async(conn,mek,m,{reply})=>reply(`🤖 Bot name: *${config.BOT_NAME||'SILVER MD'}*`));

cmd({pattern:"ownername",desc:"Owner name",category:"owner",filename:__filename},
async(conn,mek,m,{reply})=>reply(`👑 Owner: *${config.OWNER_NAME}*`));
