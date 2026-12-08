"use client";

import React from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Semester2PerbandinganItemLocalized } from "@/types/portfolio";

interface CharacterChartProps {
  data: Semester2PerbandinganItemLocalized[];
  semester1Label: string;
  semester2Label: string;
  title?: string;
}

export function CharacterChart({
  data,
  semester1Label,
  semester2Label,
  title,
}: CharacterChartProps) {
  if (!data || data.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-border bg-card/70 p-5 sm:p-6 backdrop-blur-md shadow-sm">
      {title ? (
        <h3 className="mb-4 font-display text-base sm:text-lg font-semibold tracking-tight text-foreground">
          {title}
        </h3>
      ) : null}
      <div className="h-[300px] sm:h-[340px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 12, right: 16, left: -12, bottom: 8 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="hsl(var(--border))"
              vertical={false}
            />
            <XAxis
              dataKey="aspek"
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: "hsl(var(--border))" }}
              interval={0}
              angle={-15}
              textAnchor="end"
              height={54}
            />
            <YAxis
              domain={[
                (dataMin: number) =>
                  Math.max(0, Math.floor((dataMin - 5) / 5) * 5),
                100,
              ]}
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--popover))",
                borderColor: "hsl(var(--border))",
                borderRadius: "0.75rem",
                color: "hsl(var(--popover-foreground))",
                fontSize: "0.875rem",
                boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.25)",
              }}
              itemStyle={{ color: "hsl(var(--popover-foreground))" }}
              labelStyle={{
                fontWeight: 600,
                marginBottom: "0.25rem",
                color: "hsl(var(--foreground))",
              }}
            />
            <Legend
              wrapperStyle={{
                paddingTop: "8px",
                fontSize: "0.875rem",
              }}
            />
            <Line
              type="monotone"
              dataKey="semester1"
              name={semester1Label}
              stroke="hsl(var(--chart-1))"
              strokeWidth={2.5}
              dot={{ r: 4, strokeWidth: 2, fill: "hsl(var(--background))" }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="semester2"
              name={semester2Label}
              stroke="hsl(var(--chart-2))"
              strokeWidth={3}
              dot={{ r: 4.5, strokeWidth: 2, fill: "hsl(var(--background))" }}
              activeDot={{ r: 7 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
