"use client"

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"

const data = [
  { day: "Mon", visitors: 34 },
  { day: "Tue", visitors: 52 },
  { day: "Wed", visitors: 44 },
  { day: "Thu", visitors: 68 },
  { day: "Fri", visitors: 49 },
  { day: "Sat", visitors: 85 },
  { day: "Sun", visitors: 62 },
]

const config = {
  visitors: { label: "Sample visitors", color: "#f26750" },
} satisfies ChartConfig

export function WeekendStatsChart() {
  return (
    <section className="chart" aria-labelledby="visitors-chart-title">
      <h2 id="visitors-chart-title">Visitors per day</h2>
      <p className="muted">Sample numbers for a typical week</p>
      <ChartContainer config={config} className="h-[220px] w-full" role="img" aria-label="Line chart showing sample visitor counts from Monday through Sunday">
        <LineChart accessibilityLayer data={data} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis width={30} tickLine={false} axisLine={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Line dataKey="visitors" type="monotone" stroke="var(--color-visitors)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
        </LineChart>
      </ChartContainer>
    </section>
  )
}
