import type { Destination, Group, HoursResult, PlaceType, PlannerInput, RatingSummary, Region, Vibe } from "../types"
export type DirectorySort = "top" | "reviewed" | "updated" | "spend"
export interface DirectoryFilters { group: Group | "all"; vibe: Vibe | "all"; type: PlaceType | "all"; region: Region | "all"; spend: "all" | "low" | "mid" | "high"; month: number | null }
export function getDirectoryResults(destinations: Destination[], filters: DirectoryFilters, sort: DirectorySort, search: string) {
  return destinations.filter(destination => {
    const detailsMatch = (!search || destination.name.toLowerCase().includes(search.trim().toLowerCase()) || destination.state?.toLowerCase().includes(search.trim().toLowerCase())) && (filters.vibe === "all" || destination.vibes[filters.vibe] > 0) && (filters.type === "all" || destination.type === filters.type) && (filters.region === "all" || destination.region === filters.region) && (filters.month === null || destination.goodMonths.includes(filters.month))
    const typicalSpend = ((destination.spendLow || 0) + (destination.spendHigh || 0)) / 2
    const spendMatch = filters.spend === "all" || filters.spend === "low" && typicalSpend < 5000 || filters.spend === "mid" && typicalSpend >= 5000 && typicalSpend < 8000 || filters.spend === "high" && typicalSpend >= 8000
    return detailsMatch && spendMatch
  }).sort((first, second) => {
    if (sort === "reviewed") return (second.summary?.count || 0) - (first.summary?.count || 0)
    if (sort === "updated") return Date.parse(second.lastUpdated || "") - Date.parse(first.lastUpdated || "")
    if (sort === "spend") return (first.spendLow || 0) - (second.spendLow || 0)
    const firstGroup = filters.group === "all" ? undefined : first.summary?.byGroup[filters.group]
    const secondGroup = filters.group === "all" ? undefined : second.summary?.byGroup[filters.group]
    const firstRating = firstGroup && firstGroup.count >= 5 ? firstGroup.average : first.summary?.average || 0
    const secondRating = secondGroup && secondGroup.count >= 5 ? secondGroup.average : second.summary?.average || 0
    return secondRating - firstRating
  })
}

export function getGroupRating(summary: RatingSummary | undefined, group: Group | "all") {
  const groupedRating = group === "all" ? undefined : summary?.byGroup[group]
  const hasEnoughRatings = group === "all" || Boolean(groupedRating && groupedRating.count >= 5)
  return {
    average: hasEnoughRatings ? groupedRating?.average ?? summary?.average : summary?.average,
    count: hasEnoughRatings && groupedRating ? groupedRating.count : summary?.count || 0,
    hasEnoughRatings,
  }
}

export function computeHours(dest:Destination,input:PlannerInput):HoursResult { const trip=dest.travel[input.city]; if(!trip) return {slug:dest.slug,hoursOnGround:0,avgCost:0,costPerHour:0,arrivalHour:0,extraHoursIfThu:0,offSeason:false}; const weekend=input.home==="sun9"?39:63; const travelBack=trip.mode==="flight"?trip.hours*.65:trip.hours; const hours=Math.max(0,Math.round(weekend-trip.hours-travelBack)); const stay=input.budget==="low"?900:input.budget==="mid"?1800:3200; const cost=Math.round(stay+(trip.costLow+trip.costHigh)/2); return {slug:dest.slug,hoursOnGround:hours,avgCost:cost,costPerHour:hours?Math.round(cost/hours):0,arrivalHour:trip.hours,extraHoursIfThu:input.leave==="thu10"?8:0,offSeason:!dest.goodMonths.includes(new Date().getMonth()+1)} }
export function fitsBudget(cost:number,budget:PlannerInput["budget"]){return budget==="high"||cost<=(budget==="low"?5000:8000)}
