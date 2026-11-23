export type CityCode = "del" | "blr"
export type Group = "solo" | "couple" | "friends" | "family"
export type Vibe = "chill" | "adventure" | "party" | "soul" | "culture"
export type PlaceType = "mountain" | "forest" | "city" | "beach" | "heritage"
export type Region = "north" | "south" | "west" | "east" | "central"
export type Tag = "worth_it" | "crowded" | "pricey" | "hidden_gem" | "unsafe_night"
export interface PlannerInput { city: CityCode; leave: "fri6" | "fri10" | "thu10"; home: "sun9" | "mon9"; budget: "low" | "mid" | "high"; group?: Group; vibe?: Vibe }
export interface Destination { slug: string; name: string; emoji: string; type: PlaceType; heroImage?: string; vibes: Record<Vibe, 0|1|2|3>; goodMonths: number[]; travel: Partial<Record<CityCode, { hours: number; mode: "bus"|"train"|"flight"|"car"; costLow: number; costHigh: number }>>; staysUrl: string; state?: string; region?: Region; spendLow?: number; spendHigh?: number; editorialSuits?: Group[]; summary?: RatingSummary; lastUpdated?: string }
export interface HoursResult { slug: string; hoursOnGround: number; avgCost: number; costPerHour: number; arrivalHour: number; extraHoursIfThu: number; offSeason: boolean }
export interface Spot { id: string; destinationSlug: string; name: string; travelMin: number; stayMin: number; indoor: boolean; editorialSuits: Group[]; rating?: RatingSummary; category?: string; durationMin?: number; summary?: RatingSummary }
export interface RatingSummary { count: number; average: number; byGroup: Partial<Record<Group, { count: number; average: number }>>; tags: Partial<Record<Tag, number>>; distribution?: [number, number, number] }
export interface Review { id: string; destinationSlug: string; spotId?: string; group: Group; score: 1|2|3; tags: Tag[]; comment?: string; createdAt: string; helpful: number }
export interface Photo { id: string; spotId?: string; destinationSlug: string; url: string; uploadedAt: string; takenAt?: string; dateVerified: boolean }
export interface Service { id: string; destinationSlug: string; kind: string; name: string; note?: string; updatedAt: string }
export interface Update { id: string; destinationSlug: string; category: "weather"|"road"|"closure"|"transport"|"event"|"upcoming"; text: string; createdAt: string; expiresAt: string }
export interface ForecastDay { date: string; summary: string; tempMin: number; tempMax: number; rainChance: number; snowCm?: number }
