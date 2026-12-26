import { catalog } from "./catalog";
import Cinema from "./cinema";
export const dynamic = "force-dynamic";
type Props = {
  searchParams: Promise<{ id?: string; person?: string; view?: string; q?: string }>;
};
export default async function Page({ searchParams }: Props) {
  const { films, live } = await catalog();
  const { id, person, view, q } = await searchParams;
  return (
    <Cinema
      {...{ films, live, id, person, view, initialQuery: typeof q === "string" ? q : "" }}
      key={id || person || (view ? view + (q || "") : "home")}
    />
  );
}
