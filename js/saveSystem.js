const K='deepcore_v1';
export const adapter={get:k=>localStorage.getItem(k),set:(k,v)=>localStorage.setItem(k,v)};
export const defaultState=()=>({v:1,money:0,lv:{speed:0,power:0,cap:0,mult:0},maxDepth:0,disc:{},xp:0,
stats:{blocks:0,earned:0,sold:0,time:0,sells:0,relics:0},ach:{},q:{day:'',list:[]},login:{day:'',streak:0},audio:true});
export function load(){const d=defaultState();try{const s=JSON.parse(adapter.get(K));if(s&&s.v===1)return{...d,...s,lv:{...d.lv,...s.lv},stats:{...d.stats,...s.stats}}}catch(e){}return d}
export function save(s){try{adapter.set(K,JSON.stringify(s))}catch(e){}}
