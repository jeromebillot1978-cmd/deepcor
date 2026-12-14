export const RES=[
{n:'Pierre',c:0x8a8f98,v:1,d:0,r:0,w:0},{n:'Charbon',c:0x3a3a48,v:3,d:1,r:0,w:30},{n:'Cuivre',c:0xd9783a,v:8,d:4,r:0,w:22},
{n:'Fer',c:0xb9c2cc,v:20,d:30,r:0,w:16},{n:'Argent',c:0xe6edf5,v:50,d:45,r:1,w:11},{n:'Or',c:0xffc928,v:120,d:80,r:1,w:8},
{n:'Saphir',c:0x2f6bff,v:300,d:100,r:2,w:5},{n:'Rubis',c:0xff2a4d,v:450,d:120,r:2,w:4},{n:'Diamant',c:0x6cf5ff,v:1200,d:160,r:3,w:3},
{n:'Mythril',c:0x5dffb0,v:4000,d:260,r:3,w:1.6},{n:'Noyau Éternel',c:0xd46bff,v:20000,d:400,r:4,w:.8}];
export const RAR=[{n:'Commun',c:0xffffff,p:5,f:440},{n:'Rare',c:0x4aa8ff,p:14,f:560},{n:'Épique',c:0xb45cff,p:26,f:700},{n:'Légendaire',c:0xffc21a,p:48,f:880},{n:'Mythique',c:0xff5ce6,p:90,f:1100}];
export const WORLDS=[
{n:'Surface',d:0,fog:0x6fb7ff,base:0x7a5a3a,top:0x4caf50,light:0xfff2d0},
{n:'Cavernes',d:30,fog:0x07101f,base:0x24406b,light:0x7fb0ff},
{n:'Cristaux',d:80,fog:0x120a2a,base:0x4a3a8a,light:0xc9a8ff},
{n:'Magma',d:150,fog:0x2a0a04,base:0x6a2a1a,light:0xff8a4a},
{n:'Ruines Anciennes',d:250,fog:0x1a160c,base:0x8a7a52,light:0xffe3a0},
{n:'Noyau Profond',d:380,fog:0x05010f,base:0x2a1a55,light:0xd9a8ff}];
export const UP=[
{k:'speed',n:'Vitesse',b:20,g:1.22,e:l=>`déplacement ×${(1+l*.12).toFixed(2)}`},
{k:'power',n:'Puissance',b:10,g:1.2,e:l=>`forage ×${(1+l*.18).toFixed(2)}`},
{k:'cap',n:'Capacité',b:15,g:1.22,e:l=>`sac ${12+l*8} places`},
{k:'mult',n:'Multiplicateur',b:40,g:1.3,e:l=>`ventes ×${(1+l*.15).toFixed(2)}`}];
export const cost=(u,l)=>Math.round(u.b*Math.pow(u.g,l));
export const QUESTS=[{k:'items',t:'Miner %n blocs',n:60,r:80},{k:'depth',t:'Atteindre %n m',n:30,r:120},{k:'earn',t:'Gagner %n $',n:300,r:150}];
export const ACH=[
{id:'a1',t:'Premier bloc',f:s=>s.stats.blocks>=1},{id:'a2',t:'100 blocs minés',f:s=>s.stats.blocks>=100},
{id:'a3',t:'Atteindre 50 m',f:s=>s.maxDepth>=50},{id:'a4',t:'Atteindre 250 m',f:s=>s.maxDepth>=250},
{id:'a5',t:'Gagner 10 000 $',f:s=>s.stats.earned>=1e4},{id:'a6',t:'5 découvertes',f:s=>Object.keys(s.disc).length>=5},
{id:'a7',t:'Codex complet',f:s=>Object.keys(s.disc).length>=11}];
