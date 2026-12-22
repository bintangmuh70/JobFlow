import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { StoreProvider, useStore } from "@/jobflow/store";

vi.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: { user: { id: "u1" } } } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
  },
}));
vi.mock("@/jobflow/api", async (original) => ({
  ...(await original<typeof import("@/jobflow/api")>()),
  fetchProfile: async () => ({ id: "u1", role: "siswa", name: "Uji", email: "u@x.id", school: "" }),
  loadStudentWorkspace: async () => ({ apps: [], cvs: [], checklists: {} }),
  loadGuidanceNotes: async () => [],
}));

let store: ReturnType<typeof useStore>;
function Probe() {
  store = useStore();
  return <p>{store.loading ? "memuat" : store.screen.name}</p>;
}

const popped = () =>
  new Promise<void>((resolve) =>
    window.addEventListener("popstate", () => resolve(), { once: true }),
  );

describe("Riwayat navigasi (QA RUT-02 & PERF-02)", () => {
  beforeEach(async () => {
    window.history.pushState(null, "", "/beranda");
    render(
      <StoreProvider>
        <Probe />
      </StoreProvider>,
    );
    await screen.findByText("home");
  });

  it("tombol Back peramban menyusuri menu yang tadi dibuka", async () => {
    act(() => store.go({ name: "kanban" }));
    act(() => store.go({ name: "radar" }));
    expect(window.location.pathname).toBe("/radar");

    await act(async () => {
      const done = popped();
      window.history.back();
      await done;
    });
    expect(window.location.pathname).toBe("/lamaran");
    expect(screen.getByText("kanban")).toBeInTheDocument();
  });

  it("tombol Kembali tidak menyisakan entri ganda dan tidak memicu galat konsol", async () => {
    const error = vi.spyOn(console, "error");
    act(() => store.go({ name: "form" }));
    const length = window.history.length;

    await act(async () => {
      const done = popped();
      store.back();
      await done;
    });
    expect(screen.getByText("home")).toBeInTheDocument();
    expect(window.history.length).toBe(length);
    expect(error).not.toHaveBeenCalled();
  });
});
