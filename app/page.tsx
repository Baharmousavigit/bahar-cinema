import { catalog } from "./catalog";
import Cinema from "./cinema";
import { Suspense } from "react";
import StaticCinema from "./static-cinema";
type Props = {
  searchParams: Promise<{ id?: string; person?: string; view?: string; q?: string }>;
};
export default async function Page({ searchParams }: Props) {
  const { films, live } = await catalog();
  if (process.env.NETLIFY_STATIC === "1") {
    return (
      <Suspense fallback={<Cinema films={films} live={false} initialQuery="" />}>
        <StaticCinema films={films} />
      </Suspense>
    );
  }
  const { id, person, view, q } = await searchParams;
  return (
    <Cinema
      {...{ films, live, id, person, view, initialQuery: typeof q === "string" ? q : "" }}
      key={id || person || (view ? view + (q || "") : "home")}
    />
  );
}
