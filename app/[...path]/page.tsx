import RealWeekend from '@/src/components/real-weekend'
export function generateStaticParams(){return ['p/rishikesh','p/mcleodganj','p/goa','p/coorg','rate/rishikesh','rate/mcleodganj','rate/goa','rate/coorg','admin','stats'].map(path=>({path:path.split('/')}))}
export default function RoutePage(){return <RealWeekend/>}
