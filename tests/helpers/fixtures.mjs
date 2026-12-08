/** 営業時間内の予約時刻（ローカル正午・BR-11 回避） */
export function localNoonDesiredTime() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}T12:00:00`;
}