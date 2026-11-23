export const rupees=(n:number)=>`₹${Math.round(n).toLocaleString("en-IN")}`
export const hours=(n:number)=>`${n} hrs`
export function timeAgo(date:string){const days=Math.max(0,Math.floor((Date.now()-new Date(date).getTime())/86400000));return days===0?"Taken today":`Taken ${days} day${days===1?"":"s"} ago`}
export function relativeTime(date:string){const delta=Math.max(0,Date.now()-new Date(date).getTime());const minutes=Math.floor(delta/60000);if(minutes<60)return minutes<1?"just now":`${minutes}m ago`;const hours=Math.floor(minutes/60);if(hours<24)return `${hours}h ago`;const days=Math.floor(hours/24);return days===1?"1 day ago":`${days} days ago`}
