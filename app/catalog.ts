import extraMovies from "./movies.json";
import { DatabaseSync } from "node:sqlite";
import t17868 from "./t17868.json";
import t25504 from "./t25504.json";
import t38753 from "./t38753.json";
import t38963 from "./t38963.json";
import t396 from "./t396.json";
import t41007 from "./t41007.json";
import t768 from "./t768.json";
const episodesBySeries: Record<string, Episode[]> = { t17868, t25504, t38753, t38963, t396, t41007, t768 };
import { z } from "zod";

// Only selected titles may enter the catalogue, even when TMDB is enabled.
const rows = [
  "3|157336|میان‌ستاره‌ای|Interstellar|2014-11-05|علمی‌تخیلی|8.4|کریستوفر نولان|متیو مک‌کانهی،ان هتوی|وقتی زمین دیگر جای زندگی نیست، کوپر و گروهی از کاوشگران از یک کرم‌چاله عبور می‌کنند تا خانه‌ای تازه برای انسان پیدا کنند.|zSWdZVtXT7E|19|۱۶۹ دقیقه",
  "2|1184918|ربات وحشی|The Wild Robot|2024-09-12|انیمیشن|8.3|کریس سندرز|لوپیتا نیونگو،پدرو پاسکال|رباتی در یک جزیره دورافتاده به گل می‌نشیند و با مراقبت از یک جوجه‌غاز، زبان ساکنان جزیره را یاد می‌گیرد.|67vbA5ZJdKQ|robot|۱۰۲ دقیقه",
  "13|76600|آواتار؛ راه آب|Avatar The Way of Water|2022-12-14|ماجراجویی|7.6|جیمز کامرون|سم ورثینگتون،زویی سالدانا|جیک و نیتیری برای محافظت از خانواده‌شان راهی قلمرو قبیله‌ای دریایی می‌شوند.|d9MyW72ELq0|17|۱۹۲ دقیقه",
  "1|1022789|درون و بیرون ۲|Inside Out 2|2024-06-11|انیمیشن|7.6|کلسی من|ایمی پولر،مایا هاک|رایلی وارد نوجوانی می‌شود و احساسات تازه‌ای اتاق فرمان ذهنش را به هم می‌ریزند.|LEjhY15eCx0||۹۶ دقیقه",
  "6|27205|تلقین|Inception|2010-07-15|علمی‌تخیلی|8.4|کریستوفر نولان|لئوناردو دی‌کاپریو،تام هاردی|دزدی که به خواب آدم‌ها راه پیدا می‌کند باید این بار ایده‌ای در ذهن یک وارث بکارد.|YoHD9XEInc0||۱۴۸ دقیقه",
  "15|120|ارباب حلقه‌ها؛ یاران حلقه|The Fellowship of the Ring|2001-12-18|فانتزی|8.4|پیتر جکسون|الیجا وود،ایان مک‌کلن|فرودو همراه هشت همسفر مأمور می‌شود حلقه را به کوه هلاکت برساند.|V75dMMIW2B4||۱۷۸ دقیقه",
  "5|129|شهر اشباح|Spirited Away|2001-07-20|انیمه|8.5|هایائو میازاکی|رومی هیراگی|چیهیرو در دنیای ارواح برای نجات پدر و مادرش در حمامی اسرارآمیز کار پیدا می‌کند.|ByXuk9QqQkk||۱۲۵ دقیقه",
  "12|299536|انتقام‌جویان؛ جنگ ابدیت|Avengers Infinity War|2018-04-25|اکشن|8.2|آنتونی روسو،جو روسو|رابرت داونی جونیور،کریس همسورث|انتقام‌جویان برای جلوگیری از جمع‌آوری سنگ‌های ابدیت به دست تانوس متحد می‌شوند.|6ZfuNTqbHE8||۱۴۹ دقیقه",
  "14|181808|جنگ ستارگان؛ آخرین جدای|Star Wars The Last Jedi|2017-12-13|ماجراجویی|6.8|ریان جانسن|مارک همیل،دیزی ریدلی|ری در جزیره‌ای دورافتاده از لوک اسکای‌واکر می‌خواهد به مقاومت کمک کند.|Q0CbN8sfihY||۱۵۲ دقیقه",
  "t38963|82856|مندلورین|The Mandalorian|2019-11-12|علمی‌تخیلی|8.4|جان فاورو|پدرو پاسکال|شکارچی جایزه‌بگیری در حاشیه کهکشان مسئولیت مراقبت از کودکی اسرارآمیز را می‌پذیرد.|aOC8E8z_ifw",
  "t41007|84958|لوکی|Loki|2021-06-09|فانتزی|8.2|مایکل والدرون|تام هیدلستون،اوون ویلسون|لوکی پس از گریزی غیرمنتظره گرفتار سازمانی می‌شود که بر زمان نظارت دارد.|nW948Va-l10",
  "t768|1044|سیاره زمین|Planet Earth|2006-03-05|مستند|8.6|آلستر فادرگیل|دیوید اتنبرو|از قله‌های یخ‌زده تا ژرفای غارها، زندگی جانوران را در زیستگاه‌های متفاوت دنبال کنید.",
  "t396|40075|آبشار جاذبه|Gravity Falls|2012-06-15|انیمیشن|8.6|الکس هرش|کریستن شال،جیسون ریتر|دیپر و میبل تابستان را در شهری می‌گذرانند که هر گوشه‌اش رازی پنهان دارد.",
  "t17868|83880|سیاره ما|Our Planet|2019-04-05|مستند|8.5|آلستر فادرگیل|دیوید اتنبرو|از جنگل‌های بارانی تا اقیانوس‌ها، تغییرات طبیعت بر زندگی جانوران اثر می‌گذارد.|aETNYyrqNYE",
  "t38753|82452|آواتار؛ آخرین بادافزار|Avatar The Last Airbender|2024-02-22|ماجراجویی|7.8|آلبرت کیم|گوردون کورمیر|آنگ باید چهار عنصر را مهار کند تا تعادل به جهان بازگردد.|ByAn8DF8Ykk",
  ...extraMovies,
  "t25504|74313|سیاره آبی ۲|Blue Planet II|2017-10-29|مستند|8.6|جیمز هانی‌بورن|دیوید اتنبرو|رفتارهای شگفت‌انگیز جانوران دریایی را از سواحل مرجانی تا آب‌های تاریک ببینید.",
];
type Episode = {
  season: number;
  number: number;
  name: string;
  airdate: string;
};
function seed(row: string) {
  const [
    pic,
    id,
    title,
    en,
    date,
    genre,
    score,
    director,
    cast,
    summary,
    ,
    bg,
    time,
  ] = row.split("|");
  const tv = pic.startsWith("t");
  const episodes = episodesBySeries[pic] ?? [];
  return {
    pic,
    id,
    title,
    en,
    date,
    genre,
    score: +score,
    director,
    cast,
    summary,
    bg,
    time,
    tv,
    episodes,
  };
}
export type Film = ReturnType<typeof seed>;
const schema = z.object({
  id: z.number(),
  adult: z.literal(false),
  overview: z.string().nullish(),
  vote_average: z.number(),
});
async function update(f: Film) {
  const url =
    "https://api.themoviedb.org/3/" + (f.tv ? "tv" : "movie") + "/" + f.id;
  const get = async (lang: string) =>
    schema.parse(
      await (
        await fetch(url + "?language=" + lang, {
          headers: { Authorization: "Bearer " + process.env.TMDB_TOKEN },
          signal: AbortSignal.timeout(4500),
          cache: "no-store",
        })
      ).json(),
    );
  const fa = await get("fa-IR");
  const en = fa.overview ? null : await get("en-US");
  return {
    ...f,
    summary: fa.overview || en?.overview || f.summary,
    score: +fa.vote_average.toFixed(1),
  };
}
export async function catalog() {
  // Vercel functions have a read-only project directory.
  if (process.env.VERCEL === "1" || process.env.NETLIFY_STATIC === "1") {
    return { films: rows.map(seed), live: false };
  }
  const db = new DatabaseSync("bahar.sqlite");
  try {
    db.exec(
      "CREATE TABLE IF NOT EXISTS movies (id TEXT PRIMARY KEY, data TEXT, synced INTEGER)",
    );
    const save = db.prepare("INSERT OR REPLACE INTO movies VALUES (?,?,?)");
    const read = db.prepare("SELECT * FROM movies WHERE id=?");
    const films = await Promise.all(
      rows.map(async (row) => {
        const f = seed(row),
          cached = read.get(f.id);
        if (!cached) save.run(f.id, JSON.stringify(f), 0);
        if (
          process.env.TMDB_TOKEN &&
          Number(cached?.synced || 0) < Date.now() - 86400000
        ) {
          try {
            const fresh = await update(f);
            save.run(f.id, JSON.stringify(fresh), Date.now());
            return fresh;
          } catch {
            console.warn("TMDB unavailable for", f.id);
          }
        }
        if (!cached) return f;
        const stored = JSON.parse(String(cached.data));
        delete stored.video;
        return stored as Film;
      }),
    );
    return {
      films,
      live:
        !!process.env.TMDB_TOKEN &&
        films.every(
          (f) => Number(read.get(f.id)?.synced) > Date.now() - 86400000,
        ),
    };
  } finally {
    db.close();
  }
}
