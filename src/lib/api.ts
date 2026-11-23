import type { Destination, ForecastDay, Group, Photo, Service, Spot, Update } from "../types"
const groups: Group[] = ["solo", "couple", "friends", "family"]
const destinationRows: Destination[] = [
 {slug:"rishikesh",name:"Rishikesh",emoji:"🌊",type:"mountain",heroImage:"https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1400&q=80",vibes:{chill:2,adventure:3,party:1,soul:2,culture:1},goodMonths:[2,3,4,9,10,11],travel:{del:{hours:6,mode:"train",costLow:850,costHigh:1900},blr:{hours:13,mode:"flight",costLow:4300,costHigh:7600}},staysUrl:"https://www.gostops.com/"},
 {slug:"mcleodganj",name:"McLeodganj",emoji:"⛰️",type:"mountain",heroImage:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80",vibes:{chill:3,adventure:2,party:0,soul:3,culture:3},goodMonths:[3,4,5,6,9,10],travel:{del:{hours:10,mode:"bus",costLow:1200,costHigh:2400}},staysUrl:"https://www.gostops.com/"},
 {slug:"goa",name:"Goa",emoji:"🏖️",type:"beach",heroImage:"https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1400&q=80",vibes:{chill:2,adventure:2,party:3,soul:1,culture:2},goodMonths:[1,2,3,11,12],travel:{del:{hours:14,mode:"flight",costLow:4600,costHigh:8500},blr:{hours:1.5,mode:"flight",costLow:2400,costHigh:4800}},staysUrl:"https://www.gostops.com/"}
]
const names: Record<string,string[]>={rishikesh:["Beatles Ashram","Ganga Aarti","Neer Garh Waterfall","Cafe hopping"],mcleodganj:["Triund trail","Namgyal Monastery","Bhagsu waterfall","Tibetan Museum"],goa:["Palolem beach","Fontainhas walk","Anjuna sunset","Saturday night market"]}
const spots: Spot[]=destinationRows.flatMap(d=>(names[d.slug]||[]).map((name,i)=>({id:`${d.slug}-${i}`,destinationSlug:d.slug,name,travelMin:[20,35,50,15][i],stayMin:[90,75,120,80][i],indoor:i===1||i===3,editorialSuits:groups.slice(0,3),rating:i<3?{count:12+i*7,average:[4.8,4.4,4.1][i],byGroup:{solo:{count:6,average:4.7},friends:{count:3,average:4.2}},tags:{worth_it:8,crowded:2,hidden_gem:4}}:undefined})))
const photos: Photo[]=destinationRows.flatMap((d,i)=>[0,1].map(n=>({id:`photo-${i}-${n}`,destinationSlug:d.slug,url:d.heroImage||"",uploadedAt:new Date(Date.now()-n*86400000).toISOString(),takenAt:new Date(Date.now()-(n+2)*86400000).toISOString(),dateVerified:n===0})))
const services: Service[]=destinationRows.flatMap((d,i)=>[{id:`s${i}`,destinationSlug:d.slug,kind:"Scooter rental",name:"Local wheels",note:"Ask for a helmet before you ride.",updatedAt:new Date().toISOString()},{id:`c${i}`,destinationSlug:d.slug,kind:"Cafes",name:"A good cup nearby",note:"Friendly spot for a slow morning.",updatedAt:new Date().toISOString()}])
const updates: Update[]=destinationRows.map((d,i)=>({id:`u${i}`,destinationSlug:d.slug,category:i===0?"transport":"upcoming",text:i===0?"Rafting season is open; confirm same-day river conditions.":"Weekend market and live music this Saturday.",createdAt:new Date().toISOString(),expiresAt:new Date(Date.now()+7*86400000).toISOString()}))
export async function listDestinations(){return destinationRows}
export async function getDestination(slug:string){const destination=destinationRows.find(d=>d.slug===slug);if(!destination) throw new Error("We couldn't find that place.");return {destination,spots:spots.filter(s=>s.destinationSlug===slug),photos:photos.filter(p=>p.destinationSlug===slug),services:services.filter(s=>s.destinationSlug===slug),updates:updates.filter(u=>u.destinationSlug===slug),forecast:Array.from({length:5},(_,i)=>({date:new Date(Date.now()+i*86400000).toLocaleDateString("en-IN",{weekday:"short"}),summary:["Clear","Sunny","Cloudy","Bright","A little rain"][i],tempMin:18+i%3,tempMax:28+i%3,rainChance:[5,10,25,10,40][i]} as ForecastDay))}}
export async function getRatingPage(propertySlug:string){return {propertyName:"goSTOPS",destinationSlug:propertySlug,spots:spots.filter(s=>s.destinationSlug===propertySlug)}}
export async function submitRating(_payload:{destinationSlug:string;group:Group;spots:{spotId:string;score:1|2|3;tag?:string}[];comment?:string;photos?:File[]}){return {ok:true}}
export async function reportPhoto(_id:string){return {ok:true}}
export async function trackEvent(_name:"visit"|"search"|"rating_done"|"share",_meta?:Record<string,unknown>){}
export async function adminLogin(password:string){return password==="weekend"}
export async function listReports(){return photos.map(p=>({...p,reports:2}))}
export async function hidePhoto(_id:string){return {ok:true}}
export async function upsertService(_service:Partial<Service>){return {ok:true}}
export async function deleteService(_id:string){return {ok:true}}
export async function upsertUpdate(_update:Partial<Update>){return {ok:true}}
export async function deleteUpdate(_id:string){return {ok:true}}
export async function getStats(){return {visitors:1248,searches:836,ratingsDone:94,shares:217}}
