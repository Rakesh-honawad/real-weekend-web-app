export type CityCode = "del" | "blr"
export type Group = "solo" | "couple" | "friends" | "family"
export type Vibe = "chill" | "adventure" | "party" | "soul" | "culture"
export type PlaceType = "mountain" | "forest" | "city" | "beach" | "heritage"
export interface PlannerInput { city: CityCode; leave: "fri6" | "fri10" | "thu10"; home: "sun9" | "mon9"; budget: "low" | "mid" | "high"; group?: Group; vibe?: Vibe }
export interface Destination { slug: string; name: string; emoji: string; type: PlaceType; heroImage?: string; vibes: Record<Vibe, 0|1|2|3>; goodMonths: number[]; travel: Partial<Record<CityCode, { hours: number; mode: "bus"|"train"|"flight"|"car"; costLow: number; costHigh: number }>>; staysUrl: string }
export interface HoursResult { slug: string; hoursOnGround: number; avgCost: number; costPerHour: number; arrivalHour: number; extraHoursIfThu: number; offSeason: boolean }
export interface Spot { id: string; destinationSlug: string; name: string; travelMin: number; stayMin: number; indoor: boolean; editorialSuits: Group[]; rating?: RatingSummary }
export interface RatingSummary { count: number; average: number; byGroup: Partial<Record<Group, { count: number; average: number }>>; tags: Partial<Record<"worth_it"|"crowded"|"pricey"|"hidden_gem"|"unsafe_night", number>> }
export interface Photo { id: string; spotId?: string; destinationSlug: string; url: string; takenAt?: string; uploadedAt: string; dateVerified: boolean }
export interface Service { id: string; destinationSlug: string; kind: string; name: string; note?: string; updatedAt: string }
export interface Update { id: string; destinationSlug: string; category: "weather"|"road"|"closure"|"transport"|"event"|"upcoming"; text: string; createdAt: string; expiresAt: string }
export interface ForecastDay { date: string; summary: string; tempMin: number; tempMax: number; rainChance: number; snowCm?: number }
