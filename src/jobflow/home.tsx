import { useState } from "react";
import { Mail, CalendarClock, Building2, Check, Copy, ChevronRight, Plus } from "lucide-react";
import { toast } from "sonner";
import { cn, copyText } from "@/lib/utils";
import { Btn, Header, PageBody, Panel, Sheet, StatStrip, StatusBadge } from "./ui";
import { useStore } from "./store";
import { FOLLOW_UP_DAYS, needsFollowUp, fmtDate, fmtDateTime, fmtCountdown } from "./data";
import { SCHOOL_NAME } from "@/lib/constants";

const CHECKLIST = [
  "Riset profil & produk perusahaan",
  "Latihan perkenalan diri 1 menit",
  "Siapkan 3 pertanyaan untuk pewawancara",
  "Cek koneksi & kamera",
  "Cetak/siapkan CV terbaru",
];

export function HomeScreen() {
  const { apps, user, update, go, now, checklists, toggleChecklist, guidanceNotes } = useStore();
  const name = user?.name ?? "Siswa";
  const first = name.split(" ")[0];
  const [draftFor, setDraftFor] = useState<string | null>(null);

  const followUps = apps.filter((a) => needsFollowUp(a, now));
  const prep = apps
    .flatMap((a) => a.schedules.filter((s) => s.type === "Wawancara").map((s) => ({ a, s })))
    .filter(({ s }) => s.at > now && s.at.getTime() - now.getTime() < 48 * 3600000)
    .sort((x, y) => x.s.at.getTime() - y.s.at.getTime());
  const draftApp = apps.find((a) => a.id === draftFor);

  // 4 Quick Stats untuk tampilan Dashboard Beranda
  const inProcess = apps.filter((a) =>
    ["applied", "screening", "interview", "offer"].includes(a.status),
  ).length;
  const upcomingSchedules = apps.flatMap((a) => a.schedules).filter((s) => s.at > now).length;
  const acceptedCount = apps.filter((a) => a.status === "accepted").length;

  const quickStats = [
    { label: "Total lamaran", value: apps.length },
    { label: "Sedang diproses", value: inProcess },
    { label: "Jadwal mendatang", value: upcomingSchedules },
    { label: "Diterima kerja", value: acceptedCount },
  ];

  const markFollowed = async (id: string) => {
    const ok = await update(id, { followedUp: true });
    if (!ok) return;
    setDraftFor(null);
    toast.success("Ditandai sudah follow-up");
  };

  const draftText = draftApp
    ? `Yth. Tim Rekrutmen ${draftApp.company},\n\nSemoga Bapak/Ibu dalam keadaan baik. Saya ${name}, pelamar untuk posisi ${draftApp.position} yang telah mengirimkan lamaran pada ${fmtDate(draftApp.appliedDate)}.\n\nSaya ingin menanyakan perkembangan proses seleksi untuk posisi tersebut. Saya tetap sangat antusias untuk berkontribusi di ${draftApp.company} dan siap memberikan informasi tambahan bila diperlukan.\n\nTerima kasih atas waktu dan perhatiannya.\n\nHormat saya,\n${name}`
    : "";
  const draftSubject = draftApp ? `Follow-up Lamaran ${draftApp.position} – ${name}` : "";

  return (
    <div>
      <Header
        title={`Halo, ${first}`}
        subtitle={`${SCHOOL_NAME}${user?.major ? ` · ${user.major}` : ""}${user?.studentStatus ? ` (${user.studentStatus})` : ""}`}
        right={
          <Btn size="sm" onClick={() => go({ name: "form" })} className="lg:hidden">
            <Plus className="h-4 w-4" /> Catat Lamaran
          </Btn>
        }
      />

      <PageBody className="space-y-6">
        <StatStrip label="Ringkasan lamaran" items={quickStats} />

        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-start">
          <div className="space-y-6">
            <Panel title="Tindakan hari ini" flush>
              <div className="divide-y divide-border">
                {followUps.map((a) => (
                  <div key={a.id} className="p-4 md:p-5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-soft px-2.5 py-1 text-xs font-bold text-warning-foreground">
                      <Mail className="h-3.5 w-3.5" /> Follow-up
                    </span>
                    <p className="mt-2 font-bold text-foreground">
                      {a.company} · {a.position}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Sudah {FOLLOW_UP_DAYS} hari kerja atau lebih tanpa kabar, Anda dapat melakukan
                      follow-up.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Btn size="sm" variant="warning" onClick={() => setDraftFor(a.id)}>
                        Lihat draf surel
                      </Btn>
                      <Btn size="sm" onClick={() => markFollowed(a.id)}>
                        Sudah follow-up
                      </Btn>
                    </div>
                  </div>
                ))}

                {prep.map(({ a, s }) => {
                  const c = checklists[s.id] ?? CHECKLIST.map(() => false);
                  const done = c.filter(Boolean).length;
                  return (
                    <div key={s.id} className="p-4 md:p-5">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-bold text-secondary-foreground">
                        <CalendarClock className="h-3.5 w-3.5" /> Persiapan wawancara
                      </span>
                      <p className="mt-2 font-bold text-foreground">
                        {a.company} · {a.position}
                      </p>
                      <p className="mt-1 text-sm font-medium text-foreground">
                        {s.type} · {fmtDateTime(s.at)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Sisa waktu {fmtCountdown(s.at.getTime() - now.getTime())}
                      </p>
                      <div className="mt-3 rounded-lg bg-muted p-3">
                        <p className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                          <Building2 className="h-4 w-4" /> Profil singkat perusahaan
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {a.companyNotes ??
                            `Pelajari visi, produk utama, dan budaya kerja ${a.company} sebelum wawancara berlangsung.`}
                        </p>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <p className="text-sm font-bold text-foreground">Checklist persiapan</p>
                        <span className="text-sm font-bold text-primary">
                          {done}/{CHECKLIST.length}
                        </span>
                      </div>
                      <div
                        className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted"
                        role="progressbar"
                        aria-valuenow={done}
                        aria-valuemax={5}
                      >
                        <div
                          className="h-full bg-primary transition-all"
                          style={{ width: `${(done / 5) * 100}%` }}
                        />
                      </div>
                      <ul className="mt-2 space-y-1">
                        {CHECKLIST.map((item, i) => (
                          <li key={item}>
                            <button
                              onClick={() => void toggleChecklist(s.id, i, CHECKLIST.length)}
                              className="flex w-full items-center gap-3 rounded-lg py-1.5 text-left text-sm text-foreground"
                              role="checkbox"
                              aria-checked={c[i]}
                            >
                              <span
                                className={cn(
                                  "grid h-5 w-5 shrink-0 place-items-center rounded-md border-2",
                                  c[i]
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-input bg-card",
                                )}
                              >
                                {c[i] && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                              </span>
                              <span className={cn(c[i] && "line-through")}>{item}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}

                {followUps.length === 0 && prep.length === 0 && (
                  <p className="p-5 text-sm text-muted-foreground">
                    Tidak ada tindakan mendesak hari ini. Semua lamaranmu terpantau aman.
                  </p>
                )}
              </div>
            </Panel>

            <Panel
              title="Lamaran terbaru"
              flush
              right={
                <button
                  onClick={() => go({ name: "kanban" })}
                  className="text-sm font-bold text-primary hover:underline"
                >
                  Lihat semua
                </button>
              }
            >
              <div className="divide-y divide-border">
                {[...apps]
                  .sort((x, y) => y.lastUpdated.getTime() - x.lastUpdated.getTime())
                  .slice(0, 6)
                  .map((a) => (
                    <button
                      key={a.id}
                      onClick={() => go({ name: "detail", id: a.id })}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted md:px-5"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block break-words font-bold text-foreground">
                          {a.company}
                        </span>
                        <span className="block break-words text-sm text-muted-foreground">
                          {a.position}
                        </span>
                      </span>
                      <StatusBadge status={a.status} />
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </button>
                  ))}
                {apps.length === 0 && (
                  <p className="p-5 text-sm text-muted-foreground">
                    Belum ada lamaran. Mulai catat lamaran pertamamu!
                  </p>
                )}
              </div>
            </Panel>
          </div>

          <div className="space-y-6">
            <Panel title="Catatan dari Guru BKK" flush>
              {guidanceNotes.length === 0 ? (
                <p className="p-5 text-sm text-muted-foreground">Belum ada catatan.</p>
              ) : (
                <div className="divide-y divide-border">
                  {guidanceNotes.slice(0, 3).map((n) => (
                    <div key={n.id} className="p-4 md:px-5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-bold text-foreground">{n.guruName}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {fmtDate(n.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-foreground">
                        {n.note}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </div>
        </div>
      </PageBody>

      <Sheet open={!!draftApp} onClose={() => setDraftFor(null)} title="Draf surel follow-up">
        {draftApp && (
          <div className="space-y-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Subjek
              </p>
              <p className="mt-1 rounded-lg bg-muted p-3 text-sm font-semibold text-foreground">
                {draftSubject}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Isi surel
              </p>
              <p className="mt-1 whitespace-pre-line rounded-lg bg-muted p-3 text-sm leading-relaxed text-foreground">
                {draftText}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Btn
                variant="outline"
                onClick={() => {
                  void copyText(`Subjek: ${draftSubject}\n\n${draftText}`).then((ok) =>
                    ok
                      ? toast.success("Draf disalin")
                      : toast.error("Gagal menyalin draf ke papan klip"),
                  );
                }}
              >
                <Copy className="h-4 w-4" /> Salin draf
              </Btn>
              <Btn onClick={() => markFollowed(draftApp.id)} className="px-2 text-sm">
                Tandai sudah follow-up
              </Btn>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}
