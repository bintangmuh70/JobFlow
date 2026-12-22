import { useState } from "react";
import { toast } from "sonner";
import { Btn, Field, Input, Header, PageBody, Panel, Select } from "./ui";
import { useStore } from "./store";
import { SOURCES } from "./data";

const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function FormScreen({ editId }: { editId?: string | undefined }) {
  const { apps, add, update, back } = useStore();
  const ex = apps.find((a) => a.id === editId);
  const [f, setF] = useState({
    company: ex?.company ?? "",
    position: ex?.position ?? "",
    date: ex ? toISO(ex.appliedDate) : toISO(new Date()),
    source: ex?.source ?? "LinkedIn",
    location: ex?.location ?? "",
    url: ex?.url ?? "",
    salary: ex?.salary ? ex.salary.toLocaleString("id-ID") : "",
    companyNotes: ex?.companyNotes ?? "",
  });
  const [err, setErr] = useState<Partial<Record<"company" | "position" | "date" | "url", string>>>(
    {},
  );
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof f, v: string) => setF({ ...f, [k]: v });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Partial<Record<"company" | "position" | "date" | "url", string>> = {};
    if (!f.company.trim()) er.company = "Perusahaan wajib diisi";
    if (!f.position.trim()) er.position = "Posisi wajib diisi";
    if (!f.date) er.date = "Tanggal apply wajib diisi";
    if (f.url.trim()) {
      try {
        const u = new URL(f.url.trim());
        if (!/^https?:$/.test(u.protocol)) throw 0;
      } catch {
        er.url = "Tautan harus berformat URL, contoh: https://contoh.com/lowongan";
      }
    }
    setErr(er);
    if (Object.keys(er).length) return;
    const [y = 0, m = 1, d = 1] = f.date.split("-").map(Number);
    const data = {
      company: f.company.trim(),
      position: f.position.trim(),
      appliedDate: new Date(y, m - 1, d, 9),
      source: f.source,
      location: f.location.trim(),
      url: f.url.trim() || undefined,
      salary: f.salary ? Number(f.salary.replace(/\D/g, "")) : undefined,
      companyNotes: f.companyNotes.trim() || undefined,
    };
    setSaving(true);
    if (ex) {
      const ok = await update(ex.id, data);
      setSaving(false);
      if (ok) {
        toast.success("Perubahan disimpan");
        back();
      }
    } else {
      const ok = await add(data);
      setSaving(false);
      if (ok) {
        toast.success("Lamaran disimpan ke kolom Applied");
        back();
      }
    }
  };

  return (
    <div>
      <Header
        title={ex ? "Edit lamaran" : "Catat lamaran"}
        subtitle={ex ? ex.company : "Tambahkan lamaran baru"}
        onBack={back}
      />
      <PageBody>
        <form onSubmit={submit} noValidate className="mx-auto max-w-4xl space-y-5 pb-20 md:pb-0">
          <Panel title="Lowongan">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 md:gap-x-5">
              <Field label="Perusahaan *" error={err.company}>
                <Input
                  value={f.company}
                  onChange={(e) => set("company", e.target.value)}
                  placeholder="Contoh: Tokopedia"
                  err={!!err.company}
                />
              </Field>
              <Field label="Posisi *" error={err.position}>
                <Input
                  value={f.position}
                  onChange={(e) => set("position", e.target.value)}
                  placeholder="Contoh: Junior Data Analyst"
                  err={!!err.position}
                />
              </Field>
              <Field label="Lokasi">
                <Input
                  value={f.location}
                  onChange={(e) => set("location", e.target.value)}
                  placeholder="Contoh: Jakarta Selatan"
                />
              </Field>
              <Field label="Tautan lowongan" error={err.url}>
                <Input
                  type="url"
                  inputMode="url"
                  value={f.url}
                  onChange={(e) => set("url", e.target.value)}
                  placeholder="https://"
                  err={!!err.url}
                />
              </Field>
            </div>
          </Panel>
          <Panel title="Lamaranmu">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 md:gap-x-5">
              <Field label="Tanggal apply *" error={err.date}>
                <Input
                  type="date"
                  value={f.date}
                  onChange={(e) => set("date", e.target.value)}
                  err={!!err.date}
                />
              </Field>
              <Field label="Dilamar lewat">
                <Select
                  value={f.source}
                  onChange={(v) => set("source", v)}
                  options={SOURCES.map((s) => ({ value: s, label: s }))}
                />
              </Field>
              <Field label="Ekspektasi gaji">
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-semibold text-foreground">
                    Rp
                  </span>
                  <Input
                    inputMode="numeric"
                    value={f.salary}
                    placeholder="7.000.000"
                    className="pl-11"
                    onChange={(e) => {
                      const n = e.target.value.replace(/\D/g, "");
                      set("salary", n ? Number(n).toLocaleString("id-ID") : "");
                    }}
                  />
                </div>
              </Field>
            </div>
          </Panel>
          <Panel title="Catatan">
            <Field
              label="Catatan profil perusahaan"
              hint="Opsional — muncul saat persiapan wawancara"
            >
              <textarea
                rows={3}
                value={f.companyNotes}
                onChange={(e) => set("companyNotes", e.target.value)}
                placeholder="Catat produk utama, visi, atau hal penting tentang perusahaan ini…"
                className="w-full rounded-lg border border-input bg-card p-3.5 text-[15px] text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/25"
              />
            </Field>
          </Panel>

          <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card px-5 py-3 md:static md:flex md:justify-end md:gap-3 md:border-0 md:bg-transparent md:p-0">
            <Btn type="button" variant="outline" onClick={back} className="hidden md:inline-flex">
              Batal
            </Btn>
            <Btn type="submit" disabled={saving} className="w-full md:w-auto md:px-8">
              {saving ? "Menyimpan…" : "Simpan lamaran"}
            </Btn>
          </div>
        </form>
      </PageBody>
    </div>
  );
}
