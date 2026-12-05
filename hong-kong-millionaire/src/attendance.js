import {ATTENDANCE_TARGET,ATTENDANCE_PRIZE} from './daily-extras.js';
export const CHECK_IN_PRIZE=5000;
export function checkInRewards(profile,day){
 const same=profile.attendanceDay===day;
 const attendanceStreak=same?profile.attendanceStreak:profile.attendanceDay===day-1?(profile.attendanceStreak??0)%ATTENDANCE_TARGET+1:1;
 const attendanceReward=!same&&attendanceStreak===ATTENDANCE_TARGET?ATTENDANCE_PRIZE:0;
 return {attendanceDay:day,attendanceStreak,attendanceReward,dailyRewardTotal:(profile.dailyRewardTotal??0)+CHECK_IN_PRIZE+attendanceReward};
}
