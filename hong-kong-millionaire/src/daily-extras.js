export const ATTENDANCE_TARGET = 5;
export const ATTENDANCE_PRIZE = 10000;
export const EGG_PRIZE = 5000;
export const EGG_INTERVAL = 2;
export const EGG_START_DAY = Date.UTC(2026,10,29) / 86400000;
export const EGG_EDITION = 2;

export const EGG_QUESTIONS = [
  {index:2, question:'茶餐廳水吧叫「飛砂走奶」，杯咖啡要點沖？', options:['多糖多奶','走糖走奶','走冰走奶','走糖加奶'], answer:1, explanation:'「砂」指砂糖，「奶」就係奶。飛砂走奶即係咖啡唔加糖、唔加奶。'},
  {index:6, question:'喺香港搭電車，通常由邊度上車？', options:['車頭','車身中門','車尾','兩邊都可以'], answer:2, explanation:'電車一般由車尾上車，落車先行到車頭付款。'},
  {index:11, question:'香港地名「上環」嘅英文係邊一個？', options:['Sheung Wan','Sai Wan','Shau Kei Wan','Tsuen Wan'], answer:0, explanation:'上環係 Sheung Wan。Sai Wan 係西環，Shau Kei Wan 係筲箕灣，Tsuen Wan 係荃灣。'}
];

export const EXPANDED_EGG_QUESTIONS = [
  ...EGG_QUESTIONS,
  {index:3, question:'茶餐廳嗌「熱檸茶少甜」，伙記收到咩要求？', options:['改用凍水','減少糖量','加多片檸檬','完全唔落茶'], answer:1, explanation:'「少甜」係減少甜度；「熱」同「檸茶」照原單。'},
  {index:7, question:'港鐵站名「柯士甸」嘅英文係邊個？', options:['Olympic','Jordan','Austin','East Tsim Sha Tsui'], answer:2, explanation:'柯士甸站英文是 Austin，站名取自附近的柯士甸道。'},
  {index:12, question:'街坊買菜嗰陣話「唔該搭棵蔥」，想檔主點做？', options:['順便加一棵蔥','將蔥切成粒','用蔥換走原本嘅菜','另買一扎蔥帶走'], answer:0, explanation:'喺街市「搭棵蔥」係請檔主順手附上一棵蔥，各檔做法可以唔同。'},
  {index:2, question:'上環嘅「文咸東街」指邊個英文街名？', options:['Bonham Road','Bonham Strand West','Des Voeux Road Central','Bonham Strand'], answer:3, explanation:'文咸東街叫 Bonham Strand；Bonham Strand West 係文咸西街，Bonham Road 係般咸道。'},
  {index:6, question:'在茶餐廳嗌「外賣自取」，餐點準備好後由邊個攞？', options:['由客人到店攞','由送餐員送到門口','由伙記送到下一間分店','留畀客人喺店內食'], answer:0, explanation:'「自取」即係由客人自行到店取餐。'},
  {index:11, question:'喺香港見到渡輪寫「中環 ⇄ 梅窩」，目的地梅窩喺邊個島？', options:['長洲','坪洲','大嶼山','南丫島'], answer:2, explanation:'梅窩位於大嶼山東南，與中環有渡輪來往。'}
];

export function eggQuestion(day, edition=1) {
  const days = day - EGG_START_DAY;
  const questions=edition===EGG_EDITION?EXPANDED_EGG_QUESTIONS:EGG_QUESTIONS;
  return days >= 0 && days % EGG_INTERVAL === 0 ? questions[days / EGG_INTERVAL % questions.length] : null;
}

export function offeredEgg(run) {
  if (run?.phase !== 'reveal' || run.outcome !== 'correct' || !run.dailyRewardsEnabled || run.eggChoice != null) return null;
  const egg = eggQuestion(run.day,run.eggEdition);
  return egg?.index === run.index ? egg : null;
}

export function eggPrize(run) {
  const egg = eggQuestion(run.day,run.eggEdition);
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
