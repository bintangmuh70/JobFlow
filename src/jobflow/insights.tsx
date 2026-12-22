import { useEffect, useState } from "react";
import { CalendarX2, Calendar, Download } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Empty, Header, PageBody, Panel, StatStrip } from "./ui";
import { useStore } from "./store";
import {
  computeStats,
  fmtCountdown,
  fmtDate,
  fmtDateTime,
  type Application,
  type Schedule,
} from "./data";
import { buildGoogleCalendarUrl, downloadScheduleIcs } from "./calendar";

type Item = { a: Application; s: Schedule };
type Tone = "urgent" | "upcoming" | "past";

function AgendaRow({ item: { a, s }, tone }: { item: Item; tone: Tone }) {
  const { go, now } = useStore();
  const [day, month] = fmtDate(s.at).split(" ");
  return (
    <li
      className={cn(
        "flex flex-col gap-3 p-4 md:flex-row md:items-center md:gap-5 md:px-5",
        tone === "past" && "bg-muted/60",
      )}
    >
      <button
        onClick={() => go({ name: "detail", id: a.id })}
        className="group flex min-w-0 flex-1 items-center gap-4 text-left"
      >
        <span
          className={cn(
            "grid h-14 w-14 shrink-0 place-content-center rounded-lg text-center",
            tone === "urgent"
              ? "bg-destructive text-destructive-foreground"
              : tone === "past"
                ? "bg-disabled text-disabled-foreground"
                : "bg-primary-soft text-primary",
          )}
        >
          <span className="block text-xl font-extrabold leading-none tabular-nums">{day}</span>
          <span className="mt-0.5 block text-xs font-semibold">{month}</span>
        </span>
        <span className="min-w-0">
          <span className="block font-bold text-foreground group-hover:underline">
            {s.type} · {a.company}
          </span>
          <span className="block text-sm text-muted-foreground">{a.position}</span>
          <span className="block text-sm text-foreground">{fmtDateTime(s.at)}</span>
        </span>
      </button>

      {tone === "past" ? (
        <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
          <CalendarX2 className="h-4 w-4" /> Terlewat
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <p className="md:text-right">
            <span className="block text-xs text-muted-foreground">Sisa waktu</span>
            <span
              className={cn(
                "block text-base font-extrabold tabular-nums",
                tone === "urgent" ? "text-danger-foreground" : "text-foreground",
              )}
            >
              {fmtCountdown(s.at.getTime() - now.getTime())}
            </span>
          </p>
          <div className="flex gap-2">
            <a
              href={buildGoogleCalendarUrl(a, s)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary-soft px-3 text-sm font-semibold text-primary hover:bg-primary-soft/70"
            >
              <Calendar className="h-4 w-4" /> Google Calendar
            </a>
            <button
              type="button"
              onClick={() => {
                downloadScheduleIcs(a, s);
                toast.success("Berkas kalender (.ics) diunduh");
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-sm font-semibold text-foreground hover:border-primary"
            >
              <Download className="h-4 w-4" /> .ics
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export function RadarScreen() {
  const { apps, now } = useStore();
  const items: Item[] = apps
    .flatMap((a) => a.schedules.map((s) => ({ a, s })))
    .sort((x, y) => x.s.at.getTime() - y.s.at.getTime());
  const left = (i: Item) => i.s.at.getTime() - now.getTime();
  const upcoming = items.filter((i) => left(i) > 0);

  const groups: { tone: Tone; title: string; list: Item[] }[] = [
    {
      tone: "urgent",
      title: "Kurang dari 24 jam",
      list: upcoming.filter((i) => left(i) < 86400000),
    },
    { tone: "upcoming", title: "Akan datang", list: upcoming.filter((i) => left(i) >= 86400000) },
    // Yang terakhir terlewat tampil paling atas
    { tone: "past", title: "Sudah terlewat", list: items.filter((i) => left(i) <= 0).reverse() },
  ];

  return (
    <div>
      <Header title="Radar tenggat" subtitle={`${upcoming.length} jadwal mendatang`} />
      <PageBody className="space-y-6">
        {items.length === 0 && (
          <Empty
            icon={<CalendarX2 className="h-8 w-8" />}
            text="Belum ada jadwal. Tambahkan jadwal dari halaman detail lamaran."
          />
        )}
        {groups.map(
          (g) =>
            g.list.length > 0 && (
              <Panel
                key={g.tone}
                title={g.title}
                flush
                right={
                  <span className="text-sm text-muted-foreground">{g.list.length} jadwal</span>
                }
              >
                <ul className="divide-y divide-border">
                  {g.list.map((item) => (
                    <AgendaRow key={item.s.id} item={item} tone={g.tone} />
                  ))}
                </ul>
              </Panel>
            ),
        )}
      </PageBody>
    </div>
  );
}

export function DashboardScreen() {
  const { apps } = useStore();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(t);
  }, []);
  const st = computeStats(apps);
  const stages = [
    { label: "Total lamaran", n: st.total, pct: st.total ? 100 : 0, cls: "bg-primary" },
    { label: "Sampai Interview", n: st.reached, pct: st.reachedPct, cls: "bg-primary/80" },
    { label: "Offering", n: st.offer, pct: st.offerPct, cls: "bg-success" },
    { label: "Diterima", n: st.accepted, pct: st.acceptedPct, cls: "bg-accepted" },
  ];

  return (
    <div>
      <Header title="Dasbor" subtitle="Ringkasan perjalanan karier" />
      <PageBody className="space-y-6">
        {loading ? (
          <div aria-busy="true" aria-label="Memuat" className="space-y-6">
            <div className="h-24 animate-pulse rounded-lg bg-disabled" />
            <div className="h-72 animate-pulse rounded-lg bg-disabled" />
          </div>
        ) : (
          <>
            <StatStrip
              label="Angka utama"
              items={[
                { label: "Konversi ke interview", value: `${st.reachedPct}%` },
                { label: "Interview ke offering", value: `${st.interviewToOffer}%` },
                { label: "Masih menunggu", value: st.waiting },
                { label: "Ditolak", value: st.rejected },
              ]}
            />
            <Panel title="Funnel konversi">
              <div className="space-y-5">
                {stages.map((s) => (
                  <div
                    key={s.label}
                    className="grid gap-x-5 gap-y-1.5 md:grid-cols-[160px_minmax(0,1fr)_110px] md:items-center"
                  >
                    <p className="text-sm font-semibold text-foreground">{s.label}</p>
                    <div className="h-7 overflow-hidden rounded bg-muted md:h-9">
                      <div className={cn("h-full rounded", s.cls)} style={{ width: `${s.pct}%` }} />
                    </div>
                    <p className="text-sm text-muted-foreground md:text-right">
                      <span className="text-lg font-extrabold tabular-nums text-foreground">
                        {s.n}
                      </span>{" "}
                      ({s.pct}%)
                    </p>
                  </div>
                ))}
              </div>
            </Panel>
          </>
        )}
      </PageBody>
    </div>
  );
}
