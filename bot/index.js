import makeWASocket, { useMultiFileAuthState, DisconnectReason } from '@whiskeysockets/baileys';
import P from 'pino';
import QRCode from 'qrcode';
import express from 'express';
import fs from 'fs';

const PORT = process.env.PORT || 3000;
const SECRET = process.env.BOT_API_SECRET || 'change-me';
const AUTH_DIR = process.env.AUTH_DIR || './auth_info';
fs.mkdirSync(AUTH_DIR,{recursive:true});

let sock, qrData=null, status='starting', lastError=null;
const commands = [
 'menu','help','ping','status','uptime','runtime','info','id','owner','groupinfo','admins',
 'tagall','hidetag','promote','demote','kick','add','open','close','link','revoke',
 'antilink','welcome','goodbye','mute','unmute','quote','calc','time','date','server',
 'memory','version','jid','groups','contacts','prefix','echo','say','about','privacy',
 'rules','setprefix','setwelcome','setgoodbye','afk','unafk','weather','translate',
 'sticker','toimg','tomp3','play','yt','google','news','github','npm','define','wiki',
 'short','qr','base64','unbase64','uuid','random','coin','dice','8ball','choose',
 'rate','love','ship','joke','fact','quoteofday','motivate','insult','compliment',
 'truth','dare','rps','guess','tictactoe','pinggroup','count','everyone','save',
 'reload','restart','shutdown','broadcast','setowner','addadmin','deladmin','adminslist',
 'logs','health','api','session','pair','qrlogin','logout','reset','backup','restore',
 'settings','setname','setbio','setavatar','presence','read','typing','recording',
 'react','delete','pin','unpin','forward','report','block','unblock','check',
 'whois','profile','business','groupcreate','groupupdate','groupinvite','groupjoin',
 'groupleave','groupaccept','groupreject','groupapprove','grouprejectall','grouprequests',
 'schedule','remind','todo','notes','note','delnote','listnotes','calcstats','json',
 'encode','decode','support','donate','menuadmin','menuowner','menufun','menugroup',
 'menumedia','menuutility','menuowner'
];
const uniqueCommands=[...new Set(commands)];

function authorized(req){ return req.headers['x-api-secret']===SECRET; }
function menu(){ return `╭─〔 WHATSAPP BOT V3 〕─╮
│ Commands: ${uniqueCommands.length}
│ Prefix: .
╰──────────────────────╯

${uniqueCommands.map(c=>`• .${c}`).join('\\n')}`; }

async function start(){
 const {state,saveCreds}=await useMultiFileAuthState(AUTH_DIR);
 sock=makeWASocket({auth:state,logger:P({level:'silent'}),printQRInTerminal:false});
 sock.ev.on('creds.update',saveCreds);
 sock.ev.on('connection.update',async u=>{
   if(u.qr){ qrData=await QRCode.toDataURL(u.qr); status='pairing'; }
   if(u.connection==='open'){status='connected';qrData=null;}
   if(u.connection==='close'){
     status='disconnected';
     const code=u.lastDisconnect?.error?.output?.statusCode;
     lastError=String(u.lastDisconnect?.error||'unknown');
     if(code!==DisconnectReason.loggedOut) setTimeout(start,3000);
   }
 });
 sock.ev.on('messages.upsert', async ({messages})=>{
   const m=messages?.[0]; if(!m?.message || m.key.fromMe) return;
   const jid=m.key.remoteJid;
   const text=m.message.conversation || m.message.extendedTextMessage?.text || '';
   if(!text.startsWith('.')) return;
   const [cmd,...args]=text.slice(1).trim().split(/\\s+/);
   if(cmd==='menu'||cmd==='help') await sock.sendMessage(jid,{text:menu()});
   else if(cmd==='ping') await sock.sendMessage(jid,{text:'Pong!'});
   else if(cmd==='status'||cmd==='health') await sock.sendMessage(jid,{text:`Status: ${status}\\nUptime: ${Math.floor(process.uptime())}s`});
   else if(cmd==='uptime'||cmd==='runtime') await sock.sendMessage(jid,{text:`Uptime: ${Math.floor(process.uptime())} seconds`});
   else if(cmd==='id'||cmd==='jid') await sock.sendMessage(jid,{text:`JID: ${jid}`});
   else if(cmd==='echo'||cmd==='say') await sock.sendMessage(jid,{text:args.join(' ')||'...' });
   else if(cmd==='calc'){
     const exp=args.join(' ');
     if(!/^[0-9+\\-*/().%\\s]+$/.test(exp)) return sock.sendMessage(jid,{text:'Expression non autorisée.'});
     try { await sock.sendMessage(jid,{text:`= ${Function('return '+exp)()}`}); } catch { await sock.sendMessage(jid,{text:'Calcul invalide.'}); }
   }
   else if(cmd==='time') await sock.sendMessage(jid,{text:new Date().toLocaleTimeString()});
   else if(cmd==='date') await sock.sendMessage(jid,{text:new Date().toLocaleDateString()});
   else if(cmd==='memory') await sock.sendMessage(jid,{text:`RSS: ${Math.round(process.memoryUsage().rss/1024/1024)} MB`});
   else if(uniqueCommands.includes(cmd)) await sock.sendMessage(jid,{text:`.${cmd} est disponible dans V3. Cette commande est prête pour son module dédié.`});
 });
}
start();

const app=express(); app.use(express.json());
app.get('/health',(req,res)=>res.json({ok:true,status,uptime:process.uptime(),commands:uniqueCommands.length}));
app.get('/api/status',(req,res)=>{if(!authorized(req))return res.status(401).json({error:'unauthorized'});res.json({status,uptime:process.uptime(),commands:uniqueCommands.length,lastError});});
app.get('/api/pairing',(req,res)=>{if(!authorized(req))return res.status(401).json({error:'unauthorized'});res.json({status,qr:qrData});});
app.post('/api/logout',async(req,res)=>{if(!authorized(req))return res.status(401).json({error:'unauthorized'});try{await sock?.logout();res.json({ok:true});}catch(e){res.status(500).json({error:String(e)});}});
app.get('/api/commands',(req,res)=>{if(!authorized(req))return res.status(401).json({error:'unauthorized'});res.json({count:uniqueCommands.length,commands:uniqueCommands});});
app.listen(PORT,()=>console.log(`Bot API listening on ${PORT}`));
