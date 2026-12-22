import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type InputHTMLAttributes,
  type ButtonHTMLAttributes,
} from "react";
import {
  ArrowLeft,
  Home,
  Columns3,
  Radar,
  BarChart3,
  MoreVertical,
  X,
  Plus,
  ChevronDown,
  Clock,
  MapPin,
  FileText,
  Upload,
  Trash2,
  ExternalLink,
  KeyRound,
  Loader2,
  Building2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { STATUS_DOT, STATUS_LABEL, fmtSize, type Cv, type Status } from "./data";
import { useStore, type Screen } from "./store";
import { getCvSignedUrl } from "./api";
import {
  SCHOOL_NAME,
  SCHOOL_SHORT_NAME,
  SITE_CONFIG,
  SMKN53_MAJORS,
  STUDENT_STATUSES,
} from "@/lib/constants";

type BtnVariant = "primary" | "outline" | "danger" | "ghost" | "soft" | "warning";
export function Btn({
  variant = "primary",
  className,
  size = "md",
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: BtnVariant | undefined;
  size?: "sm" | "md" | undefined;
}) {
  const v: Record<BtnVariant, string> = {
    primary: "bg-primary text-primary-foreground hover:bg-primary/90",
    outline: "border-2 border-primary bg-card text-primary hover:bg-primary-soft",
    danger: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
    ghost: "text-primary hover:bg-primary-soft",
    soft: "bg-primary-soft text-secondary-foreground hover:bg-primary-soft/70",
    warning:
      "border-2 border-warning-foreground bg-card text-warning-foreground hover:bg-warning-soft",
  };
  return (
    <button
      {...p}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:border-transparent disabled:bg-disabled disabled:text-disabled-foreground",
        size === "md" ? "h-12 px-5 text-[15px]" : "h-9 px-3 text-sm",
        v[variant],
        className,
      )}
    />
  );
}

export function Field({
  label,
  error,
  children,
  hint,
}: {
  label: string;
  error?: string | undefined;
  hint?: string | undefined;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-foreground">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
      {error && (
        <span className="mt-1 block text-sm font-medium text-danger-foreground">{error}</span>
      )}
    </label>
  );
}

const inputCls = (err?: boolean) =>
  cn(
    "h-12 w-full rounded-lg border bg-card px-3.5 text-[15px] text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/25 disabled:bg-muted disabled:text-muted-foreground",
    err ? "border-destructive" : "border-input",
  );

export function Input({
  err,
  className,
  ...p
}: InputHTMLAttributes<HTMLInputElement> & { err?: boolean | undefined }) {
  return <input {...p} aria-invalid={err || undefined} className={cn(inputCls(err), className)} />;
}

export function Select({
  value,
  onChange,
  options,
  err,
  ariaLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  err?: boolean | undefined;
  ariaLabel?: string | undefined;
}) {
  return (
    <select
      aria-label={ariaLabel}
      aria-invalid={err || undefined}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        inputCls(err),
        "appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9",
      )}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23334155' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
      }}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function Card({
  className,
  children,
  onClick,
}: {
  className?: string | undefined;
  children: ReactNode;
  onClick?: () => void | undefined;
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-lg border border-border bg-card p-4 shadow-card",
        onClick && "cursor-pointer transition-transform active:scale-[0.99]",
        className,
      )}
    >
      {children}
    </div>
  );
}

const STATUS_STYLE: Record<Status, { pill: string; badgeDot?: string }> = {
  applied: { pill: "bg-info-soft text-info-foreground" },
  screening: { pill: "bg-screening-soft text-screening-foreground" },
  interview: { pill: "bg-warning-soft text-warning-foreground" },
  offer: { pill: "bg-success-soft text-success-foreground" },
  accepted: { pill: "bg-accepted text-primary-foreground", badgeDot: "bg-primary-foreground" },
  rejected: { pill: "bg-danger-soft text-danger-foreground" },
};
export function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold",
        STATUS_STYLE[status].pill,
      )}
    >
      <span
        className={cn("h-2 w-2 rounded-full", STATUS_STYLE[status].badgeDot ?? STATUS_DOT[status])}
      />
      {STATUS_LABEL[status]}
    </span>
  );
}

/** Lebar isi yang sama untuk header, menu, isi halaman, dan footer. */
const CONTAINER = "mx-auto w-full max-w-[1240px] px-5 md:px-8";

export function PageBody({
  className,
  children,
}: {
  className?: string | undefined;
  children: ReactNode;
}) {
  return <div className={cn(CONTAINER, "py-6 md:py-8", className)}>{children}</div>;
}

/** Pita judul halaman: tombol kembali, judul, keterangan, lalu aksi di kanan. */
export function Header({
  title,
  subtitle,
  onBack,
  right,
}: {
  title: string;
  subtitle?: string | undefined;
  onBack?: () => void | undefined;
  right?: ReactNode | undefined;
}) {
  return (
    <div className="border-b border-border bg-card">
      <div className={cn(CONTAINER, "py-5 md:py-6")}>
        {onBack && (
          <button
            onClick={onBack}
            className="-ml-1 mb-2 inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali
          </button>
        )}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="min-w-0">
            <h1 className="break-words text-xl font-extrabold leading-tight tracking-tight text-foreground md:text-[26px]">
              {title}
            </h1>
            {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
          </div>
          {right && <div className="flex shrink-0 items-center gap-2">{right}</div>}
        </div>
      </div>
    </div>
  );
}

/** Kartu dengan baris judul, dipakai sebagai blok utama di semua halaman. */
export function Panel({
  title,
  right,
  children,
  flush,
  className,
}: {
  title: string;
  right?: ReactNode | undefined;
  children: ReactNode;
  /** true bila isi berupa daftar/tabel yang menempel ke tepi kartu. */
  flush?: boolean | undefined;
  className?: string | undefined;
}) {
  return (
    <section className={cn("rounded-lg border border-border bg-card shadow-card", className)}>
      <div className="flex min-h-[52px] flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5 md:px-5">
        <h2 className="text-base font-bold text-foreground">{title}</h2>
        {right}
      </div>
      <div className={cn(!flush && "p-4 md:p-5")}>{children}</div>
    </section>
  );
}

/** Deretan angka ringkasan dalam satu kartu bersekat. */
export function StatStrip({
  label,
  items,
}: {
  label: string;
  items: { label: string; value: ReactNode; note?: string | undefined }[];
}) {
  return (
    <section
      aria-label={label}
      className={cn(
        "grid gap-px overflow-hidden rounded-lg border border-border bg-border shadow-card",
        items.length === 3 ? "sm:grid-cols-3" : "grid-cols-2 lg:grid-cols-4",
      )}
    >
      {items.map((it) => (
        <div key={it.label} className="bg-card px-4 py-4 md:px-5">
          <p className="text-sm text-muted-foreground">{it.label}</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums text-foreground md:text-[28px]">
            {it.value}
          </p>
          {it.note && <p className="mt-0.5 text-xs text-muted-foreground">{it.note}</p>}
        </div>
      ))}
    </section>
  );
}

export interface NavItem {
  name: Screen["name"];
  label: string;
  /** Label pendek untuk menu bawah di HP. */
  short?: string | undefined;
  icon: typeof Home;
  badge?: number | null | undefined;
  active: boolean;
  onClick: () => void;
}

export function Brand({ light }: { light?: boolean | undefined }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <img
        src="/logo-jobflow.svg"
        alt="Logo JobFlow"
        className={cn(
          "h-11 w-11 shrink-0 rounded-lg",
          light && "ring-2 ring-primary-foreground/40",
        )}
      />
      <div className="min-w-0">
        <p
          className={cn(
            "truncate text-lg font-extrabold leading-tight tracking-tight",
            light ? "text-primary-foreground" : "text-foreground",
          )}
        >
          {SITE_CONFIG.name}
        </p>
        <p
          className={cn(
            "truncate text-xs font-medium",
            light ? "text-primary-foreground/85" : "text-muted-foreground",
          )}
        >
          {SITE_CONFIG.legalName}
        </p>
      </div>
    </div>
  );
}

export function SiteFooter({ className }: { className?: string | undefined }) {
  return (
    <footer className={cn("bg-header border-b-0! text-primary-foreground", className)}>
      <div className={cn(CONTAINER, "flex flex-col gap-5 py-7 md:flex-row md:justify-between")}>
        <Brand light />
        <div className="space-y-1.5 text-sm text-primary-foreground/85">
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {SITE_CONFIG.contact.address.full}
          </p>
          <p className="flex items-start gap-2">
            <Clock className="mt-0.5 h-4 w-4 shrink-0" /> {SITE_CONFIG.contact.workingHours}
          </p>
        </div>
      </div>
    </footer>
  );
}

/**
 * Kerangka portal untuk Siswa dan Guru BKK:
 * - Laptop: baris identitas, menu utama mendatar, isi, footer.
 * - HP: baris identitas, lalu menu bawah (siswa) atau menu geser (Guru BKK).
 */
export function PortalShell({
  nav,
  navLabel,
  mobileNav,
  userName,
  userMeta,
  userMenu,
  action,
  logoutTitle,
  logoutText,
  children,
}: {
  nav: NavItem[];
  navLabel: string;
  mobileNav: "bottom" | "scroll" | "none";
  userName: string;
  userMeta: string;
  userMenu: { label: string; onClick: () => void }[];
  action?: ReactNode | undefined;
  logoutTitle: string;
  logoutText: string;
  children: ReactNode;
}) {
  const { logout } = useStore();
  const [confirmOut, setConfirmOut] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const activeName = nav.find((it) => it.active)?.name;
  // Di HP menu Guru BKK bisa digeser; pastikan menu yang aktif selalu terlihat
  useEffect(() => {
    const row = navRef.current?.firstElementChild;
    const tab = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (row && tab) row.scrollLeft = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
  }, [activeName]);
  const initials = userName
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <header className="relative z-40 bg-card">
        <div className={cn(CONTAINER, "flex items-center justify-between gap-3 py-3")}>
          <Brand />
          <div className="flex shrink-0 items-center gap-3">
            {action}
            <Menu
              label="Menu akun"
              items={[
                ...userMenu,
                { label: "Keluar", danger: true, onClick: () => setConfirmOut(true) },
              ]}
              trigger={
                <>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-extrabold text-primary">
                    {initials}
                  </span>
                  <span className="hidden min-w-0 max-w-[320px] text-left md:block">
                    <span className="block truncate text-sm font-bold text-foreground">
                      {userName}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">{userMeta}</span>
                  </span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                </>
              }
            />
          </div>
        </div>
      </header>

      <nav
        ref={navRef}
        aria-label={navLabel}
        className={cn(
          "sticky top-0 z-30 border-b-4 border-chart-2 bg-primary",
          mobileNav !== "scroll" && "hidden lg:block",
        )}
      >
        <div className="no-scrollbar mx-auto flex w-full max-w-[1240px] overflow-x-auto px-2 md:px-5">
          {nav.map((it) => (
            <button
              key={it.name}
              onClick={it.onClick}
              aria-current={it.active ? "page" : undefined}
              className={cn(
                "inline-flex h-12 shrink-0 items-center gap-2 px-3 text-sm font-semibold text-primary-foreground transition-colors",
                it.active ? "bg-primary-foreground/20" : "hover:bg-primary-foreground/10",
              )}
            >
              <it.icon className="h-4 w-4 shrink-0" />
              {it.label}
              {!!it.badge && (
                <span className="rounded-full bg-primary-foreground px-1.5 text-xs font-bold tabular-nums text-primary">
                  {it.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </nav>
      {mobileNav !== "scroll" && <div className="h-1 bg-chart-2 lg:hidden" />}

      <main className="flex-1">{children}</main>

      <SiteFooter className={cn(mobileNav !== "scroll" && "hidden lg:block")} />

      {mobileNav === "bottom" && (
        <>
          <div className="h-20 lg:hidden" />
          <nav
            aria-label={navLabel}
            className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
          >
            <div className="mx-auto grid max-w-xl auto-cols-fr grid-flow-col">
              {nav.map((it) => (
                <button
                  key={it.name}
                  onClick={it.onClick}
                  aria-current={it.active ? "page" : undefined}
                  className={cn(
                    "flex flex-col items-center gap-1 border-t-[3px] py-2.5 text-xs font-semibold",
                    it.active
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground",
                  )}
                >
                  <it.icon className="h-5 w-5" />
                  {it.short ?? it.label}
                </button>
              ))}
            </div>
          </nav>
        </>
      )}

      <Modal
        open={confirmOut}
        onClose={() => setConfirmOut(false)}
        title={logoutTitle}
        footer={
          <>
            <Btn variant="outline" onClick={() => setConfirmOut(false)}>
              Batal
            </Btn>
            <Btn
              variant="danger"
              onClick={() => {
                setConfirmOut(false);
                void logout().then(() => toast("Anda telah keluar"));
              }}
            >
              Keluar
            </Btn>
          </>
        }
      >
        {logoutText}
      </Modal>
    </div>
  );
}

function StudentProfileSheet() {
  const {
    user,
    cvs,
    profileSheetOpen,
    setProfileSheetOpen,
    updateProfile,
    uploadCv,
    deleteCv,
    changePassword,
  } = useStore();
  const [tab, setTab] = useState<"profile" | "cv" | "security">("profile");
  const [pf, setPf] = useState({ name: "", major: "", studentStatus: "Kelas XII", phone: "" });
  const [savingProf, setSavingProf] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);
  const [confirmDelCv, setConfirmDelCv] = useState<Cv | null>(null);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [savingPw, setSavingPw] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profileSheetOpen && user) {
      const validMajor =
        user.major && (SMKN53_MAJORS as readonly string[]).includes(user.major)
          ? user.major
          : user.major
            ? "Lainnya"
            : SMKN53_MAJORS[5];
      setPf({
        name: user.name,
        major: validMajor,
        studentStatus: user.studentStatus || STUDENT_STATUSES[0],
        phone: user.phone ?? "",
      });
    }
  }, [profileSheetOpen, user]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pf.name.trim()) {
      toast.error("Nama wajib diisi");
      return;
    }
    setSavingProf(true);
    const ok = await updateProfile({
      name: pf.name,
      major: pf.major,
      studentStatus: pf.studentStatus,
      phone: pf.phone,
    });
    setSavingProf(false);
    if (ok) setProfileSheetOpen(false);
  };

  const handleUpload = async (file?: File) => {
    if (!file) return;
    setUploadingCv(true);
    try {
      await uploadCv(file);
      toast.success("CV berhasil ditambahkan ke Pustaka CV");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploadingCv(false);
    }
  };

  const openCv = async (cv: Cv) => {
    if (!cv.storagePath) return;
    try {
      const url = await getCvSignedUrl(cv.storagePath);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const savePw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 8) {
      toast.error("Kata sandi minimal 8 karakter");
      return;
    }
    if (pw !== pw2) {
      toast.error("Konfirmasi kata sandi tidak sama");
      return;
    }
    setSavingPw(true);
    const err = await changePassword(pw);
    setSavingPw(false);
    if (err) {
      toast.error(err);
      return;
    }
    setPw("");
    setPw2("");
    toast.success("Kata sandi berhasil diubah");
  };

  return (
    <Sheet
      open={profileSheetOpen}
      onClose={() => setProfileSheetOpen(false)}
      title="Profil, Pustaka CV & Keamanan"
    >
      <div className="mb-4 grid grid-cols-3 gap-1 rounded-lg bg-muted p-1">
        {(
          [
            ["profile", "Profil"],
            ["cv", `CV (${cvs.length})`],
            ["security", "Kata Sandi"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={cn(
              "rounded-lg py-2 text-xs font-bold transition-colors",
              tab === k
                ? "bg-card text-primary shadow-card"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "profile" && (
        <form onSubmit={saveProfile} className="space-y-3.5">
          <div className="flex items-center gap-2 rounded-lg bg-primary-soft px-3.5 py-2.5 text-xs font-bold text-primary">
            <Building2 className="h-4 w-4 shrink-0" /> {SCHOOL_NAME} (Terkunci Eksklusif)
          </div>
          <Field label="Nama lengkap *">
            <Input
              value={pf.name}
              onChange={(e) => setPf({ ...pf, name: e.target.value })}
              placeholder="Nama lengkap"
            />
          </Field>
          <Field label="Jurusan">
            <Select
              ariaLabel="Jurusan"
              value={pf.major}
              onChange={(v) => setPf({ ...pf, major: v })}
              options={SMKN53_MAJORS.map((m) => ({ value: m, label: m }))}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Status">
              <Select
                ariaLabel="Status siswa"
                value={pf.studentStatus}
                onChange={(v) => setPf({ ...pf, studentStatus: v })}
                options={STUDENT_STATUSES.map((st) => ({ value: st, label: st }))}
              />
            </Field>
            <Field label="No. HP / WA">
              <Input
                type="tel"
                value={pf.phone}
                onChange={(e) => setPf({ ...pf, phone: e.target.value })}
                placeholder="0812-xxxx-xxxx"
              />
            </Field>
          </div>
          <Btn type="submit" disabled={savingProf} className="w-full">
            {savingProf ? "Menyimpan…" : "Simpan profil"}
          </Btn>
        </form>
      )}

      {tab === "cv" && (
        <div className="space-y-3">
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              void handleUpload(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          {cvs.length === 0 ? (
            <div className="rounded-lg border-2 border-dashed border-input p-5 text-center text-sm text-muted-foreground">
              Belum ada CV PDF tersimpan. Unggah CV kamu agar bisa dilampirkan cepat ke berbagai
              lamaran.
            </div>
          ) : (
            <div className="space-y-2">
              {cvs.map((c) => (
                <div
                  key={c.id ?? c.name}
                  className="flex items-center gap-3 rounded-lg border border-border bg-card p-3"
                >
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-danger-soft text-danger-foreground">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-foreground">{c.name}</p>
                    <p className="text-xs text-muted-foreground">PDF · {fmtSize(c.size)}</p>
                  </div>
                  <button
                    type="button"
                    aria-label="Buka PDF"
                    onClick={() => void openCv(c)}
                    className="grid h-9 w-9 place-items-center rounded-lg text-primary hover:bg-primary-soft"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Hapus CV"
                    onClick={() => setConfirmDelCv(c)}
                    className="grid h-9 w-9 place-items-center rounded-lg text-danger-foreground hover:bg-danger-soft"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <Btn
            type="button"
            variant="outline"
            disabled={uploadingCv}
            className="w-full"
            onClick={() => fileRef.current?.click()}
          >
            {uploadingCv ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {uploadingCv ? "Mengunggah…" : "Unggah PDF baru (maks. 5 MB)"}
          </Btn>
        </div>
      )}

      {tab === "security" && (
        <form onSubmit={savePw} className="space-y-3.5">
          <div className="flex items-center gap-2 rounded-lg bg-muted px-3.5 py-2.5 text-xs text-muted-foreground">
            <KeyRound className="h-4 w-4 shrink-0 text-primary" />
            Ubah kata sandi akun <strong className="text-foreground">{user?.email}</strong>
          </div>
          <Field label="Kata sandi baru" hint="Minimal 8 karakter">
            <Input
              type="password"
              autoComplete="new-password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="Masukkan kata sandi baru"
            />
          </Field>
          <Field label="Konfirmasi kata sandi baru">
            <Input
              type="password"
              autoComplete="new-password"
              value={pw2}
              onChange={(e) => setPw2(e.target.value)}
              placeholder="Ulangi kata sandi baru"
            />
          </Field>
          <Btn type="submit" disabled={savingPw} className="w-full">
            {savingPw ? "Memperbarui…" : "Perbarui kata sandi"}
          </Btn>
        </form>
      )}
      <Modal
        open={!!confirmDelCv}
        onClose={() => setConfirmDelCv(null)}
        title="Hapus berkas CV?"
        footer={
          <>
            <Btn variant="outline" onClick={() => setConfirmDelCv(null)}>
              Batal
            </Btn>
            <Btn
              variant="danger"
              onClick={() => {
                if (confirmDelCv) void deleteCv(confirmDelCv);
                setConfirmDelCv(null);
              }}
            >
              Hapus
            </Btn>
          </>
        }
      >
        Berkas <strong className="text-foreground">{confirmDelCv?.name}</strong> akan dihapus
        permanen dan dilepas dari lamaran terkait.
      </Modal>
    </Sheet>
  );
}

export function StudentShell({ children }: { children: ReactNode }) {
  const { screen, go, user, apps, now, setProfileSheetOpen } = useStore();
  const upcomingCount = apps.flatMap((a) => a.schedules).filter((s) => s.at > now).length;
  const inKanban = ["kanban", "detail", "form"].includes(screen.name);

  const item = (
    name: "home" | "kanban" | "radar" | "dashboard",
    label: string,
    icon: typeof Home,
    extra?: { short?: string; badge?: number },
  ): NavItem => ({
    name,
    label,
    icon,
    ...extra,
    active: name === "kanban" ? inKanban : screen.name === name,
    onClick: () => go({ name }),
  });

  return (
    <>
      <PortalShell
        navLabel="Navigasi utama"
        // Form lamaran punya tombol simpan yang menempel di bawah layar HP
        mobileNav={screen.name === "form" || screen.name === "detail" ? "none" : "bottom"}
        nav={[
          item("home", "Beranda", Home),
          item("kanban", "Lamaran", Columns3, { badge: apps.length }),
          item("radar", "Radar Tenggat", Radar, { short: "Radar", badge: upcomingCount }),
          item("dashboard", "Dasbor Analitik", BarChart3, { short: "Dasbor" }),
        ]}
        userName={user?.name ?? "Siswa"}
        userMeta={`${user?.studentStatus ?? "Kelas XII"} · ${user?.major ?? SCHOOL_SHORT_NAME}`}
        userMenu={[{ label: "Profil & CV", onClick: () => setProfileSheetOpen(true) }]}
        action={
          <Btn size="sm" onClick={() => go({ name: "form" })} className="hidden lg:inline-flex">
            <Plus className="h-4 w-4" /> Catat Lamaran
          </Btn>
        }
        logoutTitle={`Keluar dari ${SITE_CONFIG.name}?`}
        logoutText="Anda perlu masuk kembali untuk melihat lamaran Anda."
      >
        {children}
      </PortalShell>
      <StudentProfileSheet />
    </>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children?: ReactNode | undefined;
  footer?: ReactNode | undefined;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-5 animate-fade"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-[380px] rounded-lg bg-card p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-bold text-foreground">{title}</h2>
        {children && <div className="mt-2 text-[15px] text-muted-foreground">{children}</div>}
        {footer && <div className="mt-5 grid grid-cols-2 gap-3">{footer}</div>}
      </div>
    </div>
  );
}

export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 animate-fade md:items-center md:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-[88vh] w-full max-w-[460px] overflow-y-auto rounded-t-xl bg-card p-5 pb-8 animate-sheet md:max-w-xl md:rounded-lg md:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-border md:hidden" />
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-foreground">{title}</h2>
          <button
            aria-label="Tutup"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full bg-muted text-foreground hover:bg-muted/80"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Menu({
  items,
  trigger,
  label = "Menu",
}: {
  items: { label: string; onClick: () => void; danger?: boolean | undefined }[];
  /** Isi tombol; bawaan: ikon titik tiga. */
  trigger?: ReactNode | undefined;
  label?: string | undefined;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", h);
    return () => document.removeEventListener("pointerdown", h);
  }, [open]);
  return (
    <div ref={ref} className="relative" onClick={(e) => e.stopPropagation()}>
      <button
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={cn(
          trigger
            ? "flex items-center gap-2.5 rounded-lg p-1 hover:bg-muted"
            : "grid h-9 w-9 place-items-center rounded-lg text-foreground hover:bg-muted",
        )}
      >
        {trigger ?? <MoreVertical className="h-5 w-5" />}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-40 mt-1 min-w-[190px] overflow-hidden rounded-lg border border-border bg-card py-1 shadow-xl">
          {items.map((it) => (
            <button
              key={it.label}
              onClick={() => {
                setOpen(false);
                it.onClick();
              }}
              className={cn(
                "block w-full px-4 py-2.5 text-left text-sm font-semibold hover:bg-muted",
                it.danger ? "text-danger-foreground" : "text-foreground",
              )}
            >
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Empty({ text, icon }: { text: string; icon?: ReactNode | undefined }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border bg-card px-4 py-8 text-center text-sm font-medium text-muted-foreground">
      {icon}
      {text}
    </div>
  );
}
