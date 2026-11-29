export const ATTENDANCE_TARGET = 5;
export const ATTENDANCE_PRIZE = 10000;
export const EGG_PRIZE = 5000;
export const EGG_INTERVAL = 2;
export const EGG_START_DAY = Date.UTC(2026,10,29) / 86400000;

export const EGG_QUESTIONS = [
  {index:2, question:'茶餐廳水吧叫「飛砂走奶」，杯咖啡要點沖？', options:['多糖多奶','走糖走奶','走冰走奶','走糖加奶'], answer:1, explanation:'「砂」指砂糖，「奶」就係奶。飛砂走奶即係咖啡唔加糖、唔加奶。'},
  {index:6, question:'喺香港搭電車，通常由邊度上車？', options:['車頭','車身中門','車尾','兩邊都可以'], answer:2, explanation:'電車一般由車尾上車，落車先行到車頭付款。'},
  {index:11, question:'香港地名「上環」嘅英文係邊一個？', options:['Sheung Wan','Sai Wan','Shau Kei Wan','Tsuen Wan'], answer:0, explanation:'上環係 Sheung Wan。Sai Wan 係西環，Shau Kei Wan 係筲箕灣，Tsuen Wan 係荃灣。'}
];

export function eggQuestion(day) {
  const days = day - EGG_START_DAY;
  return days >= 0 && days % EGG_INTERVAL === 0 ? EGG_QUESTIONS[days / EGG_INTERVAL % EGG_QUESTIONS.length] : null;
}

export function offeredEgg(run) {
  if (run?.phase !== 'reveal' || run.outcome !== 'correct' || !run.dailyRewardsEnabled || run.eggChoice != null) return null;
  const egg = eggQuestion(run.day);
  return egg?.index === run.index ? egg : null;
}

export function eggPrize(run) {
  const egg = eggQuestion(run.day);
  return run.dailyRewardsEnabled && egg && run.eggChoice === egg.answer ? EGG_PRIZE : 0;
}

export function dailyRewards(profile, run) {
  const attendanceStreak = Number.isInteger(profile.attendanceDay) && profile.attendanceDay === run.day - 1
    ? ((profile.attendanceStreak ?? 0) % ATTENDANCE_TARGET) + 1 : 1;
  const attendanceReward = attendanceStreak === ATTENDANCE_TARGET ? ATTENDANCE_PRIZE : 0;
  return {
    attendanceStreak,
    attendanceDay: run.day,
    attendanceReward,
    dailyRewardTotal: (profile.dailyRewardTotal ?? 0) + attendanceReward + eggPrize(run)
  };
}

export function exitQuote(run) {
  if (run.reason === 'wrong') {
    if (run.correct < 5) return '熱身題先跌一跌，當行快咗撞到閘機，下一轉再拍卡。';
    if (run.correct < 10) return '好彩有保險線兜住，杯凍檸茶仲叫得起。';
    return '上到咁高先跣一跣，起碼落返地仲有六萬蚊。';
  }
  if (run.reason === 'walk') {
    return run.payout >= 60000 ? '識時務者為俊傑，袋袋平安先至係大智慧。'
      : '識收手都係本事，茶餐廳叫嘢食都要睇荷包啦。';
  }
  return run.reason === 'timeout' ? '個鐘跑得快過尾班車，睇埋解析，下次早一站落車。' : '';
}
