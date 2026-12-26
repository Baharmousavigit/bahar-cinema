"use client";
import { useState, useEffect } from "react";
import { createElement } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  Search,
  Heart,
  Bookmark,
  ChevronLeft,

  Star,
  Clapperboard,
  House,
  Tv,
  Library,
  Clock3,
  X,
  Trash2,
} from "lucide-react";
import type { Film } from "./catalog";
type Note = {
  fav?: boolean;
  watch?: boolean;
  at?: number;
  rating?: number;
  text?: string;
};
type Notes = Record<string, Note>;
const num = (n: number) => n.toLocaleString("fa-IR");
const date = (s: string) =>
  new Date(s).toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replaceAll("ي", "ی")
    .replaceAll("ك", "ک")
    .replace(/[\s‌؛]/g, "");
const tabs = ["خانه", "فیلم‌ها", "سریال‌ها", "فهرست من"];
const tabIcons = [House, Clapperboard, Tv, Library];
const paths = ["/", "/?view=movies", "/?view=shows", "/?view=library"];
const library = ["علاقه‌مندی‌ها", "بعداً می‌بینم", "تاریخچه", "نقدهای من"];
const people = (f: Film) => [...f.director.split("،"), ...f.cast.split("،")];
function Cards({ items }: { items: Film[] }) {
  return (
    <div className="cards">
      {items.map((f) => (
        <Link key={f.id} href={"/?id=" + f.id} className="card">
          <div>
            <img alt="" src={"/" + f.pic + ".jpg"} />
            <span>
              <Star size={13} fill="currentColor" />
              {num(f.score)}
            </span>
          </div>
          <strong>{f.title}</strong>
          <small>
            {f.genre} · {date(f.date).split(" ").pop()}
          </small>
        </Link>
      ))}
    </div>
  );
}
function Rail({
  title,
  items,
  href,
}: {
  title: string;
  items: Film[];
  href: string;
}) {
  return (
    <section>
      <div className="heading">
        <h2>{title}</h2>
        <Link href={href}>
          مشاهده همه <ChevronLeft size={17} />
        </Link>
      </div>
      <div className="rail">
        <Cards items={items} />
      </div>
    </section>
  );
}
function Discover({ films }: { films: Film[] }) {
  const [limit, setLimit] = useState(100);
  const [pick, setPick] = useState<Film>();
  const movies = films.filter((film) => !film.tv);
  const minutes = (film: Film) =>
    Number(film.time.split(" ")[0].replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1776)));
  const suggestions = movies.filter((film) => minutes(film) <= limit)
    .sort((a, b) => b.score - a.score).slice(0, 6);
  const director = "کریستوفر نولان";
  return (
    <div className="discover">
      <section>
        <div className="heading"><h2>دو فیلم از {director}</h2></div>
        <div className="double-feature">
          {movies.filter((film) => film.director === director).map((film) => (
            <Link key={film.id} href={"/?id=" + film.id}>
              <img loading="lazy" alt="" src={"/" + (film.bg || "bg" + film.id) + ".jpg"} />
              <div>
                <small>{film.id === "27205" ? "سفر به عمق رؤیا" : "سفر به آن سوی کهکشان"}</small>
                <h3>{film.title}</h3>
                <span>{film.time} <ChevronLeft size={18} /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section>
        <div className="heading"><h2>چقدر وقت داری؟</h2></div>
        <div className="group">
          {[90, 100, 120, 180].map((value) => (
            <button key={value} aria-pressed={limit === value} onClick={() => setLimit(value)}>
              تا {num(value)} دقیقه
            </button>
          ))}
        </div>
        <div className="timed-films">
          {suggestions.map((film) => (
            <Link key={film.id} href={"/?id=" + film.id}>
              <img loading="lazy" alt="" src={"/" + film.pic + ".jpg"} />
              <div><strong>{film.title}</strong><small>{num(minutes(film))} دقیقه · {film.genre}</small></div>
              <span><Star size={14} fill="currentColor" />{num(film.score)}</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="surprise">
        <div>
          <h2>انتخاب امشب با بهار سینما</h2>
          <button className="primary" onClick={() => {
            const choices = movies.filter((film) => film.id !== pick?.id);
            setPick(choices[Math.floor(Math.random() * choices.length)]);
          }}>{pick ? "یک فیلم دیگر" : "یک فیلم پیشنهاد بده"}</button>
        </div>
        <div aria-live="polite">
          {pick && <Link href={"/?id=" + pick.id}>
            <img alt="" src={"/" + pick.pic + ".jpg"} />
            <div><h3>{pick.title}</h3><small>{pick.genre} · {num(minutes(pick))} دقیقه</small></div>
            <ChevronLeft />
          </Link>}
        </div>
      </section>
    </div>
  );
}
export default function Cinema({
  films,
  live,
  id,
  view,
  person,
  initialQuery,
}: {
  films: Film[];
  live: boolean;
  id?: string;
  view?: string;
  person?: string;
  initialQuery: string;
}) {
  const [notes, setNotes] = useState<Notes>({}),
    [q, setQ] = useState(initialQuery),
    [genre, setGenre] = useState(""),
    [min, setMin] = useState(0),
    [sort, setSort] = useState(""),
    [tab, setTab] = useState(0),
    [season, setSeason] = useState(1),
    [msg, message] = useState("");
  const reduced = useReducedMotion();
  const featured = films.slice(0, 6);
  const selected = films.find((f) => f.id === id),
    f = selected || films[0],
    note = notes[f.id] || {};
  const lib = view === "library",
    search = view === "search",
    home = !view && !person && !selected;
  function persist(n: Notes) {
    setNotes(n);
    try {
      localStorage.setItem("bahar", JSON.stringify(n));
    } catch {
      message("ذخیره در مرورگر ممکن نیست");
    }
  }
  function edit(p: Note, filmId = f.id) {
    persist({ ...notes, [filmId]: { ...notes[filmId], ...p } });
  }
  useEffect(() => {
    let n: Notes = {};
    try {
      n = JSON.parse(localStorage.getItem("bahar") || "{}");
    } catch {}
    if (selected)
      persist({ ...n, [selected.id]: { ...n[selected.id], at: Date.now() } });
    else setNotes(n);
  }, [selected]);
  const list = films
    .filter((m) => {
      const n = notes[m.id];
      if (person) return people(m).includes(person);
      if (lib) return [n?.fav, n?.watch, n?.at, n?.text || n?.rating][tab];
      return (
        (search || m.tv === (view === "shows")) &&
        normalize(m.title + m.en).includes(normalize(q)) &&
        (!genre || m.genre === genre) &&
        m.score >= min
      );
    })
    .sort((a, b) =>
      lib && tab === 2
        ? (notes[b.id].at || 0) - (notes[a.id].at || 0)
        : sort === "new"
          ? b.date.localeCompare(a.date)
          : sort === "top"
            ? b.score - a.score
            : 0,
    );
  const seasons = Array.from(new Set(f.episodes.map((e) => e.season)));
  return (
    <>
      <header>
        <Link className="logo" href="/">
          <svg width="42" height="42" viewBox="0 0 48 48" aria-hidden>
            <path
              fill="#f21924"
              d="M22 46C5 40 1 29 3 17c12 1 19 9 19 19M26 46c17-6 21-17 19-29-12 1-19 9-19 19M24 3q-17 16 0 27Q41 19 24 3"
            />
            <path fill="white" d="M21 11v11l9-5.5z" />
          </svg>
          بهار <b>سینما</b>
        </Link>
        <nav aria-label="منوی اصلی">
          {tabs.map((t, i) => (
            <Link
              key={t}
              aria-current={
                (home
                  ? 0
                  : view === "movies" || selected?.tv === false
                    ? 1
                    : view === "shows" || selected?.tv
                      ? 2
                      : lib
                        ? 3
                        : -1) === i
                  ? "page"
                  : undefined
              }
              href={paths[i]}
            >
              {createElement(tabIcons[i], { size: 19, "aria-hidden": true })}
              {t}
            </Link>
          ))}
        </nav>
        <div className="tools">
          <Link aria-label="جستجو" href="/?view=search">
            <Search />
          </Link>
          <Link aria-label="علاقه‌مندی‌ها" href={paths[3]}>
            <Heart />
          </Link>
        </div>
      </header>
      <main>
        {home || selected ? (
          <>
            {home && (
              <form className="quick-search" role="search" action="/">
                <input type="hidden" name="view" value="search" />
                <Search size={20} aria-hidden="true" />
                <input type="search" name="q" aria-label="نام فیلم یا سریال" placeholder="جستجوی فیلم و سریال" />
                <button type="submit">جستجو</button>
              </form>
            )}
            <div className={home ? "feature-strip" : undefined} role={home ? "region" : undefined} aria-label={home ? "فیلم‌های پیشنهادی" : undefined} tabIndex={home ? 0 : undefined}>
              {(home ? featured : [f]).map((f, index) => (
            <article key={f.id} className={home ? "hero featured" : "hero"}>
              <motion.img
                key={f.id}
                className="bg"
                src={"/" + (f.bg || (home ? "bg" + f.id : f.pic)) + ".jpg"}
                alt=""
                initial={reduced ? false : { scale: 1.07, opacity: 0.35 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1.1 }}
              />
              <div className="intro">
                <div className="eyebrow"><Clapperboard size={18} />{home ? "انتخاب بهار سینما" : f.tv ? "سریال" : "فیلم سینمایی"}</div>
                {index === 0 ? <h1>{f.title}</h1> : <h2>{f.title}</h2>}
                <div className="meta">
                  <span>
                    <Star size={17} fill="currentColor" />
                    {num(f.score)}
                  </span>{" "}
                  • {date(f.date).split(" ").pop()} • {f.genre} •{" "}
                  {f.time || num(seasons.length) + " فصل"}
                </div>
                <p>{f.summary}</p>
                <div className="actions">
                  {home && <Link className="primary" href={"/?id=" + f.id}>معرفی فیلم <ChevronLeft size={18} /></Link>}
                  <button
                    aria-label="بعداً می‌بینم"
                    aria-pressed={!!notes[f.id]?.watch}
                    onClick={() => edit({ watch: !notes[f.id]?.watch }, f.id)}
                  >
                    <Bookmark fill={notes[f.id]?.watch ? "currentColor" : "none"} />
                  </button>
                  {selected && (
                    <button
                      aria-label="پسندیدن"
                      aria-pressed={!!note.fav}
                      onClick={() => edit({ fav: !note.fav })}
                    >
                      <Heart fill={note.fav ? "currentColor" : "none"} />
                    </button>
                  )}
                </div>
              </div>
            </article>
              ))}
            </div>
            {home ? (
              <>
                <Rail
                  title="فیلم‌های منتخب"
                  items={[1, 4, 3, 5, 2, 6, 7, 8, 0].map((i) => films[i])}
                  href={paths[1]}
                />
                <Rail
                  title="انیمیشن‌های منتخب"
                  items={films.filter((m) => !m.tv && m.genre === "انیمیشن")}
                  href={paths[1]}
                />
                <Rail
                  title="سریال‌های دیدنی"
                  items={films.filter((m) => m.tv)}
                  href={paths[2]}
                />
                <Discover films={films} />
              </>
            ) : (
              <>
                <section className="panel">
                  <h2>{f.en}</h2>
                  <p>تاریخ انتشار {date(f.date)}</p>
                  {[f.director, f.cast].map((group, i) => (
                    <div className="group" key={i}>
                      {i ? "بازیگران" : "کارگردان / سازنده"}
                      {group.split("،").map((name) => (
                        <Link
                          key={name}
                          href={"/?person=" + encodeURIComponent(name)}
                        >
                          {name}
                        </Link>
                      ))}
                    </div>
                  ))}
                </section>
                {f.tv && (
                  <section className="panel">
                    <div className="heading">
                      <h2>قسمت‌ها</h2>
                      <select
                        aria-label="فصل"
                        value={season}
                        onChange={(e) => setSeason(+e.target.value)}
                      >
                        {seasons.map((s) => (
                          <option key={s} value={s}>
                            فصل {num(s)}
                          </option>
                        ))}
                      </select>
                    </div>
                    {f.episodes
                      .filter((e) => e.season === season)
                      .map((e) => (
                        <div className="episode" key={e.number}>
                          قسمت {num(e.number)} <b dir="auto">{e.name}</b>
                          <small>{e.airdate && date(e.airdate)}</small>
                        </div>
                      ))}
                  </section>
                )}
                <section className="panel">
                  <h2>نقد و امتیاز من</h2>
                  <p>فقط در همین مرورگر ذخیره می‌شود.</p>
                  <div className="stars">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <button
                        key={i}
                        aria-label={i + " ستاره"}
                        onClick={() =>
                          edit({ rating: note.rating === i ? 0 : i })
                        }
                      >
                        <Star
                          fill={
                            (note.rating || 0) >= i ? "currentColor" : "none"
                          }
                        />
                      </button>
                    ))}
                  </div>
                  <form
                    key={note.text || ""}
                    onSubmit={(e) => {
                      e.preventDefault();
                      edit({
                        text: String(
                          new FormData(e.currentTarget).get("review"),
                        ).trim(),
                      });
                      message("نقد ذخیره شد");
                    }}
                  >
                    <textarea
                      name="review"
                      placeholder="نظرت درباره این اثر چیست؟"
                      defaultValue={note.text}
                      required
                      maxLength={3000}
                    />
                    <button className="primary">ذخیره نقد</button>
                    {note.text && (
                      <button
                        type="button"
                        onClick={() => {
                          edit({ text: "" });
                          message("نقد حذف شد");
                        }}
                      >
                        <Trash2 /> حذف
                      </button>
                    )}{" "}
                    {msg}
                  </form>
                </section>
                <Rail
                  title="پیشنهادهای مشابه"
                  items={films
                    .filter((m) => m.tv === f.tv && m !== f)
                    .sort(
                      (a, b) =>
                        Number(b.genre === f.genre) -
                        Number(a.genre === f.genre),
                    )}
                  href={paths[f.tv ? 2 : 1]}
                />
              </>
            )}
          </>
        ) : (
          <section className="browse">
            <h1>
              {person ||
                (lib
                  ? "فهرست من"
                  : search
                    ? "جستجو"
                    : view === "shows"
                      ? "سریال‌ها"
                      : "فیلم‌ها")}
            </h1>
            {person ? (
              <p>
                {[
                  ...new Set(
                    list.map((m) =>
                      m.director.includes(person)
                        ? "کارگردان / سازنده"
                        : "بازیگر",
                    ),
                  ),
                ].join(" و ")}{" "}
                · آثار موجود در بهار سینما
              </p>
            ) : lib ? (
              <div className="group">
                {library.map((l, i) => (
                  <button
                    aria-pressed={tab === i}
                    key={l}
                    onClick={() => setTab(i)}
                  >
                    {l}
                  </button>
                ))}
                {tab === 2 && list.length > 0 && (
                  <button
                    onClick={() =>
                      persist(
                        Object.fromEntries(
                          Object.entries(notes).map(([k, n]) => [
                            k,
                            { ...n, at: 0 },
                          ]),
                        ),
                      )
                    }
                  >
                    <Trash2 size={16} />
                    پاک کردن تاریخچه
                  </button>
                )}
              </div>
            ) : (
              <>
                <label>
                  <Search />
                  <input
                    autoFocus={search}
                    placeholder="نام فارسی یا انگلیسی فیلم و سریال"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                  />
                  {q && (
                    <button aria-label="پاک کردن" onClick={() => setQ("")}>
                      <X />
                    </button>
                  )}
                </label>
                <div className="group">
                  <select
                    aria-label="ژانر"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                  >
                    <option value="">همه ژانرها</option>
                    {Array.from(
                      new Set(
                        films
                          .filter((m) => search || m.tv === (view === "shows"))
                          .map((m) => m.genre),
                      ),
                    ).map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                  <select
                    aria-label="امتیاز"
                    onChange={(e) => setMin(+e.target.value)}
                  >
                    <option value="0">همه امتیازها</option>
                    <option value="7">۷ به بالا</option>
                    <option value="8">۸ به بالا</option>
                  </select>
                  <select
                    aria-label="ترتیب"
                    onChange={(e) => setSort(e.target.value)}
                  >
                    <option value="">پیشنهادی</option>
                    <option value="new">تازه‌ترین</option>
                    <option value="top">بالاترین امتیاز</option>
                  </select>
                </div>
              </>
            )}
            {list.length ? (
              <Cards items={list} />
            ) : (
              <div className="empty">
                {lib && (
                  <div className="empty-posters" aria-hidden="true">
                    {films.slice(0, 3).map((film) => (
                      <img key={film.id} src={"/" + film.pic + ".jpg"} alt="" />
                    ))}
                  </div>
                )}
                <p>{lib ? "این فهرست هنوز خالی است." : "نتیجه‌ای پیدا نشد."}</p>
                {lib && <Link className="primary" href={paths[1]}>دیدن فیلم‌ها</Link>}
              </div>
            )}
          </section>
        )}
      </main>
      <footer>
        بهار سینما ·{" "}
        {live ? "اطلاعات از TMDB" : "نسخه آزمایشی با امتیازهای نمونه"} ·{" "}
        <a href="https://www.tvmaze.com/">اطلاعات سریال از TVmaze</a> ·{" "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA</a>
        <small dir="ltr">
          This product uses the TMDB API but is not endorsed or certified by
          TMDB.
        </small>
      </footer>
    </>
  );
}
