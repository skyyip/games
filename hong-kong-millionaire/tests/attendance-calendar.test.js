import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkInRewards,CHECK_IN_PRIZE} from '../src/attendance.js';
import {dailyRewards,eggQuestion,EGG_EDITION,EGG_START_DAY,exitQuote} from '../src/daily-extras.js';
import {FESTIVALS,festivalForDay} from '../src/calendar-features.js';
import {DAILY_FEATURE_EDITION,dailyFeatureQuestion,DAILY_FEATURE_BANKS} from '../src/daily-feature-questions.js';
const day=s=>Date.parse(s+'T00:00:00Z')/86400000;
test('any mode advances a shared consecutive-day streak, resets every 5 days, while a daily settlement cannot count that day twice',()=>{
 let p={dailyRewardTotal:0};
 for(let i=0;i<11;i++){
  p={...p,...checkInRewards(p,day('2026-11-20')+i)};
  assert.equal(p.attendanceStreak,i%5+1);
  assert.equal(p.attendanceReward,i%5===4?50000:0);
  const daily=dailyRewards(p,{day:p.attendanceDay});
  assert.equal(daily.attendanceStreak,p.attendanceStreak);assert.equal(daily.attendanceReward,0);assert.equal(daily.dailyRewardTotal,p.dailyRewardTotal);
 }
 assert.equal(p.dailyRewardTotal,11*CHECK_IN_PRIZE+100000);
 assert.equal(checkInRewards(p,p.attendanceDay+2).attendanceStreak,1);
 const old=dailyRewards(p,{day:p.attendanceDay-3});assert.equal(old.attendanceDay,p.attendanceDay);assert.equal(old.attendanceReward,0);
});
test('festival dates use lunar dates and Hong Kong solar terms, with a three-day window and independent egg',()=>{
 for(const [date,name]of [['2026-02-17','農曆新年'],['2026-04-05','清明'],['2026-06-19','端午'],['2026-09-25','中秋'],['2026-10-18','重陽'],['2026-12-22','冬至'],['2026-07-30','香港電車啟用紀念'],['2026-10-01','香港地鐵通車紀念']]){
  const d=day(date),festival=festivalForDay(d);assert.equal(festival.name,name);
  for(const offset of [-1,0,1])assert.equal(festivalForDay(d+offset),festival);
  assert.equal(dailyFeatureQuestion(d,7,DAILY_FEATURE_EDITION),festival.question);
  if(d>=EGG_START_DAY)assert.equal(eggQuestion(d,EGG_EDITION),festival.egg);
  assert(exitQuote({day:d,reason:'complete'}).includes(festival.quote));
 }
 for(const f of FESTIVALS)for(const q of [f.question,f.egg]){assert.equal(new Set(q.options).size,4);assert(q.answer>=0&&q.answer<4);}
 assert.equal(festivalForDay(day('2026-03-12')),null);
});
test('season weighting grows modestly without locking the daily round; twin questions remain occasional and two photos remain distinct',()=>{
 let baseline=0,current=0,days=0,twins=0;
 for(let d=day('2027-01-01');d<day('2028-01-01');d++){
  const photo=[];for(let i=0;i<15;i++){const q=dailyFeatureQuestion(d,i,DAILY_FEATURE_EDITION);if(q?.choiceImages)photo.push(q);}
  assert.equal(photo.length,2);assert.equal(new Set(photo.map(q=>q.id)).size,2);
  if(photo.some(q=>q.category.includes('雙胞胎')))twins++;
  if(festivalForDay(d))continue;days++;
  if(dailyFeatureQuestion(d,7,13))baseline++;
  if(dailyFeatureQuestion(d,7,DAILY_FEATURE_EDITION))current++;
 }
 assert(current>baseline*1.7);assert(current/days<.6);assert(twins>30&&twins<50);
 assert.equal(DAILY_FEATURE_BANKS[DAILY_FEATURE_EDITION].photos.filter(q=>q.category.includes('雙胞胎')).length,27);
});
