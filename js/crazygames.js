const sdk=()=>window.CrazyGames&&window.CrazyGames.SDK;
export const CG={ready:false,onAd:null,
async init(){try{const s=sdk();if(s){await s.init();this.ready=true}}catch(e){this.ready=false}},
start(){try{this.ready&&sdk().game.gameplayStart()}catch(e){}},
stop(){try{this.ready&&sdk().game.gameplayStop()}catch(e){}},
happy(){try{this.ready&&sdk().game.happytime()}catch(e){}},
rewarded(){return new Promise(res=>{if(!this.ready){res(true);return}
const f=ok=>{this.onAd&&this.onAd(false);res(ok)};
try{sdk().ad.requestAd('rewarded',{adStarted:()=>this.onAd&&this.onAd(true),adFinished:()=>f(true),adError:()=>f(false)})}catch(e){f(false)}})}};
