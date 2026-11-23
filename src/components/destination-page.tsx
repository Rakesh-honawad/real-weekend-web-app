"use client"

import { useEffect, useState } from "react"
import { ArrowLeft, ArrowUpRight, Camera, Check, Heart, MapPin, Share2, Star } from "lucide-react"
import { getDestination, markHelpful, reportPhoto } from "../lib/api"
import { FOOTER_TEXT } from "../config"
import { relativeTime, timeAgo } from "../lib/format"
import { getGroupRating } from "../lib/engine"
import type { Group } from "../types"

const groups: { value: Group | "all"; label: string }[] = [
  { value: "all", label: "Everyone" }, { value: "solo", label: "Solo" }, { value: "couple", label: "Couple" }, { value: "friends", label: "Friends" }, { value: "family", label: "Family" },
]

export function DestinationPage({ slug, onOpen }: { slug: string; onOpen: (path: string) => void }) {
  const [data, setData] = useState<Awaited<ReturnType<typeof getDestination>> | null>(null)
  const [group, setGroup] = useState<Group | "all">("all")
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setFailed(false)
    getDestination(slug, group === "all" ? undefined : group).then(result => { if (active) setData(result) }).catch(() => { if (active) setFailed(true) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [slug, reload, group])

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: `${data?.destination.name} reviews`, text: `A few honest notes before you visit ${data?.destination.name}.`, url })
      else { await navigator.clipboard.writeText(url); setMessage("Link copied. Send it to your weekend group.") }
    } catch { setMessage("Could not share just now. You can copy the page link from your browser.") }
  }
  const helpful = async (reviewId: string) => {
    await markHelpful(reviewId)
    setData(current => current ? { ...current, reviews: current.reviews.map(review => review.id === reviewId ? { ...review } : review) } : current)
  }

  if (loading) return <main className="destination-page"><div className="destination-loading" role="status">Loading traveller notes…</div></main>
  if (failed || !data) return <main className="destination-page"><div className="destination-loading" role="alert">We couldn&apos;t load this place. <button type="button" onClick={() => setReload(value => value + 1)}>Try again</button></div></main>

  const { destination, spots, reviews, photos, updates } = data
  const { average: rating, count: groupCount, hasEnoughRatings: hasGroupRating } = getGroupRating(destination.summary, group)
  const ratingOutOfFive = rating ? (rating / 3) * 5 : 0
  const activeUpdates = updates
  return <main className="destination-page">
    <button type="button" className="destination-back" onClick={() => onOpen("/")}><ArrowLeft aria-hidden="true" /> All destinations</button>
    <section className="destination-hero">
      <img src={destination.heroImage} alt={`${destination.name} in ${destination.state || "India"}`} />
      <div className="destination-hero-overlay"><span className="destination-kicker">TRAVELLER NOTES · SAMPLE DATA</span><h1>{destination.name}</h1><p><MapPin aria-hidden="true" /> {destination.state} · {destination.region}</p></div>
    </section>
    <section className="destination-overview"><div><span className="destination-kicker">THE QUICK READ</span><h2>Would travellers go again?</h2><p>Short, honest notes from people who have actually been there. Mock entries are marked as samples.</p></div><div className="destination-score"><div><Star fill="currentColor" aria-hidden="true" /><strong>{destination.summary?.count ? ratingOutOfFive.toFixed(1) : "New"}</strong><span>/ 5</span></div><small>{groupCount || 0} sample ratings</small>{group !== "all" && !hasGroupRating && <small className="destination-warning">Not enough {group} ratings yet</small>}</div></section>
    <section className="destination-section"><div className="destination-section-heading"><div><span className="destination-kicker">THE GOOD, THE HONEST, THE USEFUL</span><h2>Recent reviews</h2></div><button type="button" className="destination-share" onClick={() => void share()}><Share2 aria-hidden="true" /> Share place</button></div>
      <div className="destination-groups" aria-label="Filter ratings by travel group">{groups.map(option => <button key={option.value} type="button" aria-pressed={group === option.value} className={group === option.value ? "selected" : ""} onClick={() => setGroup(option.value)}>{option.label}</button>)}</div>
      <div className="destination-reviews">{reviews.length ? reviews.map(review => <article className="destination-review" key={review.id}><div className="destination-review-meta"><span className="destination-review-score">{["", "★", "★★★", "★★★★★"][review.score]} <small>{review.score === 1 ? "Not worth it" : review.score === 2 ? "It was okay" : "Worth the trip"}</small></span><span className="destination-sample">Sample</span></div><div className="destination-review-group">A {review.group} weekend · {relativeTime(review.createdAt)}</div>{review.comment && <p className="destination-review-copy">“{review.comment}”</p>}<div className="destination-review-footer"><div>{review.tags.map(tag => <span key={tag}>{tag.replaceAll("_", " ")}</span>)}</div><button type="button" onClick={() => void helpful(review.id)}><Heart aria-hidden="true" /> Helpful <b>{review.helpful}</b></button></div></article>) : <div className="destination-empty">No reviews here yet. You could be the first traveller to leave a useful note.</div>}</div>
    </section>
    <section className="destination-section destination-spots"><div className="destination-section-heading"><div><span className="destination-kicker">SMALL STOPS, BIG PAYOFFS</span><h2>Places people mention</h2></div><span className="destination-sample">Sample ratings</span></div><div className="destination-spot-grid">{spots.map(spot => <article className="destination-spot" key={spot.id}><span className="destination-spot-rating"><Star fill="currentColor" aria-hidden="true" /> {spot.rating ? ((spot.rating.average / 5) * 5).toFixed(1) : "New"}</span><h3>{spot.name}</h3><p>{spot.category || (spot.indoor ? "Indoor stop" : "Local favourite")}</p><div className="destination-spot-tags">{Object.entries(spot.rating?.tags || {}).filter(([, count]) => count > 0).slice(0, 2).map(([tag]) => <span key={tag}>{tag.replaceAll("_", " ")}</span>)}</div></article>)}</div></section>
    <section className="destination-section"><div className="destination-section-heading"><div><span className="destination-kicker">FRESH FROM THE CAMERA ROLL</span><h2>Recent photos</h2></div><Camera aria-hidden="true" /></div>{photos.length ? <div className="destination-photo-grid">{photos.map(photo => <figure key={photo.id}><img src={photo.url} alt={`Sample photo from ${destination.name}`} loading="lazy" /><figcaption>{photo.dateVerified && photo.takenAt ? timeAgo(photo.takenAt) : "Unverified date"} · Sample <button type="button" onClick={() => { void reportPhoto(photo.id); setMessage("Thanks for helping keep this useful.") }}>Report</button></figcaption></figure>)}</div> : <p className="destination-empty">No photos yet. Add a rating to share a weekend moment.</p>}</section>
    <section className="destination-section destination-updates"><div className="destination-section-heading"><div><span className="destination-kicker">A FEW LOCAL DETAILS</span><h2>Recent updates</h2></div></div>{activeUpdates.length ? activeUpdates.map(update => <article className="destination-update" key={update.id}><span>{update.category}</span><p>{update.text}</p><small>{relativeTime(update.createdAt)} · Sample</small></article>) : <p className="destination-empty">No current updates. Check back closer to your trip.</p>}</section>
    <section className="destination-rate"><div><span className="destination-kicker">BE THE TRAVELLER YOU WISH YOU HAD</span><h2>Been to {destination.name}?</h2><p>Leave a quick rating. No account, no long forms.</p></div><button type="button" onClick={() => onOpen(`/rate/${destination.slug}`)}>Leave a review <ArrowUpRight aria-hidden="true" /></button></section>
    <footer className="directory-footer">{FOOTER_TEXT}</footer>
    {message && <div className="destination-toast" role="status">{message}<button type="button" aria-label="Dismiss" onClick={() => setMessage("")}><Check aria-hidden="true" /></button></div>}
  </main>
}
