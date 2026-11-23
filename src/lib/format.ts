export const rupees=(n:number)=>`₹${Math.round(n).toLocaleString("en-IN")}`
export const hours=(n:number)=>`${n} hrs`
export function timeAgo(date:string){const days=Math.max(0,Math.floor((Date.now()-new Date(date).getTime())/86400000));return days===0?"Taken today":`Taken ${days} day${days===1?"":"s"} ago`}
