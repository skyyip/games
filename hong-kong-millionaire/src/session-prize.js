import {earned,insurance} from './game.js';
import {practiceReward} from './economy.js';

export function liveSessionPrize(run,wallet){
 if(!run||!['retry','weekend'].includes(run.kind))return null;
 if(run.phase==='finished')return run.credit??run.payout??0;
 if(run.kind==='retry')return run.phase==='reveal'&&run.outcome==='wrong'?insurance(run.correct):earned(run.correct);
 return practiceReward(run.correct,wallet?.practiceDay===run.day?wallet.practiceEarned:0);
}
