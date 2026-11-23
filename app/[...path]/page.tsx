import RealWeekend from '@/src/components/real-weekend'
export function generateStaticParams(){return ['results','p/rishikesh','p/mcleodganj','p/goa','rate/rishikesh','rate/mcleodganj','rate/goa','admin','stats'].map(path=>({path:path.split('/')}))}
export default function RoutePage(){return <RealWeekend/>}
