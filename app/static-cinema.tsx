"use client";
import { useSearchParams } from "next/navigation";
import Cinema from "./cinema";
import type { Film } from "./catalog";

export default function StaticCinema({ films }: { films: Film[] }) {
  const params = useSearchParams();
  return (
    <Cinema
      key={params.toString()}
      films={films}
      live={false}
      id={params.get("id") || undefined}
      view={params.get("view") || undefined}
      person={params.get("person") || undefined}
      initialQuery={params.get("q") || ""}
    />
  );
}
