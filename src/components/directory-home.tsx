"use client"

import { useMemo, useState } from "react"
import { ArrowDownUp, ArrowUpRight, Check, ChevronDown, SlidersHorizontal, X } from "lucide-react"
import { trackEvent } from "../lib/api"
import { getDirectoryResults, getGroupRating, type DirectoryFilters, type DirectorySort } from "../lib/engine"
import { FOOTER_TEXT } from "../config"
import type { Destination, Group, PlaceType, Region, Vibe } from "../types"

const groupOptions: { value: Group | "all"; label: string }[] = [
  { value: "all", label: "Everyone" }, { value: "solo", label: "Solo" }, { value: "couple", label: "Couple" }, { value: "friends", label: "Friends" }, { value: "family", label: "Family" },
]
const vibeOptions: { value: Vibe; label: string }[] = [
  { value: "chill", label: "Chill" }, { value: "adventure", label: "Adventure" }, { value: "party", label: "Party" }, { value: "soul", label: "Soul" }, { value: "culture", label: "Culture" },
]
const typeOptions: { value: PlaceType; label: string }[] = [
  { value: "mountain", label: "Mountain" }, { value: "forest", label: "Forest" }, { value: "city", label: "City" }, { value: "beach", label: "Beach" }, { value: "heritage", label: "Heritage" },
]
const regionOptions: { value: Region; label: string }[] = [
  { value: "north", label: "North" }, { value: "south", label: "South" }, { value: "west", label: "West" }, { value: "east", label: "East" }, { value: "central", label: "Central" },
]
const sortOptions: { value: DirectorySort; label: string }[] = [
  { value: "top", label: "Top rated" }, { value: "reviewed", label: "Most reviewed" }, { value: "updated", label: "Recently updated" }, { value: "spend", label: "Lowest spend" },
]
const currentMonth = new Date().getMonth() + 1
const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const initialFilters: DirectoryFilters = { group: "all", vibe: "all", type: "all", region: "all", spend: "all", month: currentMonth }

function FilterSelect<T extends string>({ id, label, value, options, onChange }: { id: string; label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
  return <label className="directory-field" htmlFor={id}>{label}<span className="directory-select-wrap"><select id={id} value={value} onChange={event => onChange(event.target.value as T)}>{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select><ChevronDown aria-hidden="true" /></span></label>
}

function Rating({ destination, group }: { destination: Destination; group: Group | "all" }) {
  const summary = destination.summary
  const { average: score, count, hasEnoughRatings } = getGroupRating(summary, group)
  const valueOutOfFive = score ? (score / 3) * 5 : 0
  const fallback = group !== "all" && !hasEnoughRatings
  return <div className="directory-rating" aria-label={summary?.count ? `${valueOutOfFive.toFixed(1)} out of 5 from ${summary.count} sample ratings` : "No sample ratings yet"}>
    <span className="directory-stars" aria-hidden="true">{Array.from({ length: 5 }, (_, index) => <span key={index} className={index < Math.round(valueOutOfFive) ? "is-filled" : ""}>★</span>)}</span>
    <strong>{summary?.count ? valueOutOfFive.toFixed(1) : "New"}</strong>
    {summary?.count ? <span className="directory-rating-count">({count} sample ratings)</span> : <span className="directory-rating-count">Be the first to review</span>}
    {fallback && <span className="directory-fallback">Not enough {group} ratings yet</span>}
  </div>
}

function DestinationCard({ destination, group, index, onOpen }: { destination: Destination; group: Group | "all"; index: number; onOpen: (path: string) => void }) {
  const editorialPick = group !== "all" && !((destination.summary?.byGroup[group]?.count || 0) >= 5) && destination.editorialSuits?.includes(group)
  return <article className="directory-card" style={{ animationDelay: `${index * 60}ms` }}>
    <button type="button" className="directory-card-image" onClick={() => onOpen(`/p/${destination.slug}`)} aria-label={`Read reviews for ${destination.name}`}>
      <img src={destination.heroImage} alt={`${destination.name}, ${destination.state || "India"}`} loading="lazy" />
      <span className="directory-place-type">{destination.type}</span>
      {editorialPick && <span className="directory-our-pick"><Check aria-hidden="true" /> Our pick</span>}
    </button>
    <div className="directory-card-body">
      <div className="directory-place-heading"><div><p className="directory-location">{destination.state} <span>·</span> {destination.region}</p><button className="directory-title-link" type="button" onClick={() => onOpen(`/p/${destination.slug}`)}>{destination.name} <ArrowUpRight aria-hidden="true" /></button></div><span className="directory-emoji" aria-hidden="true">{destination.emoji}</span></div>
      <p className="directory-summary">{destination.vibes.chill >= 2 ? "A slower kind of escape, with plenty to explore." : "Big weekend energy, with a little bit of everything."}</p>
      <Rating destination={destination} group={group} />
      <div className="directory-card-footer"><span>₹{(destination.spendLow || 0).toLocaleString("en-IN")}–₹{(destination.spendHigh || 0).toLocaleString("en-IN")} <small>typical weekend</small></span><span>{destination.goodMonths.map(month => monthNames[month - 1]).slice(0, 3).join(" · ")} <small>best months</small></span></div>
    </div>
  </article>
}

export function DirectoryHome({ destinations, onOpen }: { destinations: Destination[]; onOpen: (path: string) => void }) {
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState<DirectorySort>("top")
  const [filters, setFilters] = useState<DirectoryFilters>(initialFilters)
  const [sheetOpen, setSheetOpen] = useState(false)
  const activeFilterCount = Number(filters.group !== "all") + Number(filters.vibe !== "all") + Number(filters.type !== "all") + Number(filters.region !== "all") + Number(filters.spend !== "all") + Number(filters.month !== null)
  const results = useMemo(() => getDirectoryResults(destinations, filters, sort, search), [destinations, filters, sort, search])

  const updateFilter = <K extends keyof DirectoryFilters>(key: K, value: DirectoryFilters[K]) => {
    setFilters(current => ({ ...current, [key]: value }))
    void trackEvent("filter", { filter: key, value })
  }
  const clearFilters = () => {
    setFilters({ ...initialFilters, month: null })
    setSearch("")
    void trackEvent("filter", { action: "clear" })
  }
  const onSearch = (value: string) => setSearch(value)
  const selectedGroup = filters.group
  const filterSummary = [`Group · ${selectedGroup === "all" ? "Everyone" : groupOptions.find(item => item.value === selectedGroup)?.label}`, `Vibe · ${filters.vibe === "all" ? "Any" : vibeOptions.find(item => item.value === filters.vibe)?.label}`, `Type · ${filters.type === "all" ? "Any" : typeOptions.find(item => item.value === filters.type)?.label}`, `Region · ${filters.region === "all" ? "Anywhere" : regionOptions.find(item => item.value === filters.region)?.label}`, `Spend · ${filters.spend === "all" ? "Any" : filters.spend === "low" ? "Under ₹5k" : filters.spend === "mid" ? "₹5k–₹8k" : "₹8k+"}`, filters.month === currentMonth ? "Good this month" : filters.month ? `Best in ${monthNames[filters.month - 1]}` : "Best in · Any month"]
  return <main className="directory-page">
    <section className="directory-hero"><div className="directory-hero-copy"><span className="directory-kicker">HONEST TAKES. BETTER WEEKENDS.</span><h1>Know a place<br />before you <em>go.</em></h1><p>Real traveller ratings, fresh photos, and the little local details you wish you knew sooner.</p><label className="directory-search"><span aria-hidden="true">⌕</span><input type="search" placeholder="Search a destination" value={search} onChange={event => onSearch(event.target.value)} onBlur={() => { if (search.trim()) void trackEvent("search", { query: search.trim() }) }} aria-label="Search a destination" /></label></div><aside className="directory-hero-note"><span className="directory-note-emoji" aria-hidden="true">✳</span><p>Weekends are short.<br /><strong>Make the good ones count.</strong></p><span>4 places to start · India</span></aside></section>
    <section className="directory-listing" aria-label="Destination reviews">
      <div className="directory-toolbar"><div><span className="directory-eyebrow">THE DESTINATION DIRECTORY</span><h2>Places worth the trip <span>{results.length}</span></h2></div><label className="directory-sort"><ArrowDownUp aria-hidden="true" /><span className="sr-only">Sort destinations</span><select value={sort} onChange={event => setSort(event.target.value as DirectorySort)}>{sortOptions.map(option => <option value={option.value} key={option.value}>{option.label}</option>)}</select></label></div>
      <div className="directory-filter-sticky"><div className="directory-quick-filters" aria-label="Active filters"><button type="button" onClick={() => setSheetOpen(true)} className="directory-filter-button"><SlidersHorizontal aria-hidden="true" /> Filters {activeFilterCount > 0 && <span>{activeFilterCount}</span>}</button>{filterSummary.length ? <div className="directory-filter-chips">{filterSummary.map(item => <button key={item} type="button" aria-label={`${item}; edit filters`} onClick={() => setSheetOpen(true)}>{item}</button>)}</div> : <span className="directory-filter-hint">Pick a vibe, group, or good month</span>}</div><button type="button" className="directory-filter-edit" onClick={() => setSheetOpen(true)}>Edit filters</button></div>
      <div className="directory-grid">{results.length ? results.map((destination, index) => <DestinationCard key={destination.slug} destination={destination} group={selectedGroup} index={index} onOpen={onOpen} />) : <div className="directory-empty"><span aria-hidden="true">◌</span><h3>No places found</h3><p>Try a different search or clear a couple of filters.</p><button type="button" className="directory-clear" onClick={clearFilters}>Clear filters</button></div>}</div>
    </section>
    <footer className="directory-footer">{FOOTER_TEXT}</footer>
    {sheetOpen && <div className="directory-sheet-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setSheetOpen(false) }}><section className="directory-sheet" role="dialog" aria-modal="true" aria-labelledby="directory-sheet-title"><div className="directory-sheet-header"><div><span className="directory-eyebrow">MAKE IT YOUR KIND OF TRIP</span><h2 id="directory-sheet-title">Filters</h2></div><button type="button" className="directory-sheet-close" onClick={() => setSheetOpen(false)} aria-label="Close filters"><X aria-hidden="true" /></button></div><div className="directory-filter-fields"><FilterSelect id="group-filter" label="Who is going" value={filters.group} options={groupOptions} onChange={value => updateFilter("group", value)} /><FilterSelect id="vibe-filter" label="Vibe" value={filters.vibe} options={[{ value: "all", label: "Any vibe" }, ...vibeOptions]} onChange={value => updateFilter("vibe", value)} /><FilterSelect id="type-filter" label="Place type" value={filters.type} options={[{ value: "all", label: "Any type" }, ...typeOptions]} onChange={value => updateFilter("type", value)} /><FilterSelect id="region-filter" label="Region" value={filters.region} options={[{ value: "all", label: "Anywhere in India" }, ...regionOptions]} onChange={value => updateFilter("region", value)} /><FilterSelect id="spend-filter" label="Weekend spend" value={filters.spend} options={[{ value: "all", label: "Any budget" }, { value: "low", label: "Under ₹5k" }, { value: "mid", label: "₹5k to ₹8k" }, { value: "high", label: "₹8k and up" }]} onChange={value => updateFilter("spend", value)} /><FilterSelect id="month-filter" label="Best in" value={filters.month === null ? "all" : String(filters.month)} options={[{ value: "all", label: "Any month" }, ...monthNames.map((name, index) => ({ value: String(index + 1), label: index + 1 === currentMonth ? `${name} · Good this month` : name }))]} onChange={value => updateFilter("month", value === "all" ? null : Number(value))} /></div><div className="directory-sheet-actions"><button type="button" className="directory-clear" onClick={clearFilters}>Clear</button><button type="button" className="directory-apply" onClick={() => setSheetOpen(false)}>Show {results.length} places</button></div></section></div>}
  </main>
}
