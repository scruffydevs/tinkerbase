"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { buildAdminData, type AdminData } from "@/lib/admin/data";
import { MemoryStore, type StoreState } from "@/lib/memory";
import { seedClock } from "@/lib/memory/demo";
import { Wordmark } from "../Nav";
import { ChildView, type Act, type ChildTab } from "./ChildView";
import { Engine } from "./Engine";
import { Login } from "./Login";
import { Overview } from "./Overview";
import { AVATAR_COLORS, Avatar, Badge } from "./ui";

// The team console. It is reached only by typing /admin on the end of the address; nothing on the public site links to it.
// Everything shown is synthetic. Sign-in is bypassed for now (see Login.tsx).

const KEY = "tinkerbase.admin.session";
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => void listeners.delete(cb);
};
const snapshot = () => {
  try {
    return sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
};
const signIn = () => {
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {
    /* blocked: the console still opens for this view */
  }
  emit();
};
const signOut = () => {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  emit();
};

let cached: AdminData | null = null;
const getData = () => (cached ??= buildAdminData());

type View = { page: "overview" } | { page: "engine" } | { page: "child"; id: string; tab: ChildTab };

export function AdminApp() {
  const signedIn = useSyncExternalStore(subscribe, snapshot, () => "") === "1";
  const [local, setLocal] = useState(false); // used only if sessionStorage is blocked
  if (!signedIn && !local) {
    return <Login onEnter={() => { signIn(); setLocal(true); }} />;
  }
  return <Console onSignOut={() => { signOut(); setLocal(false); }} />;
}

function Console({ onSignOut }: { onSignOut: () => void }) {
  const data = getData();
  const [json, setJson] = useState<StoreState>(data.memory);
  const [view, setView] = useState<View>({ page: "overview" });
  const store = useMemo(() => MemoryStore.from(json, seedClock), [json]);

  // Changes run in click handlers, where the real clock is allowed.
  const act: Act = (fn) => {
    const s = MemoryStore.from(JSON.parse(JSON.stringify(json)), () => new Date());
    fn(s);
    setJson(JSON.parse(JSON.stringify(s.toJSON())));
  };

  const waiting = (id: string) => store.state.memories.filter((m) => m.childId === id && m.status === "candidate").length;
  const openChild = (id: string) => setView({ page: "child", id, tab: "file" });
  const child = view.page === "child" ? data.children.find((c) => c.id === view.id) : undefined;

  const navBtn = (active: boolean) =>
    `flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold transition-colors ${active ? "bg-ink text-white" : "hover:bg-sun-tint"}`;

  return (
    <div className="min-h-screen bg-paper-deep">
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b-[2.5px] border-ink bg-ink px-4 py-2.5 text-white">
        <div className="flex items-center gap-3">
          <Wordmark light />
          <span className="hidden font-mono text-xs uppercase tracking-widest text-white/60 sm:inline">Team console</span>
        </div>
        <div className="flex items-center gap-3">
          <Badge tone="yellow" title="Every child, parent and message here is made up">Demo data</Badge>
          <button type="button" onClick={onSignOut} className="rounded-full border-2 border-white/40 px-3 py-1 text-xs font-bold hover:bg-white/10">Sign out</button>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-5 px-4 py-5 md:grid-cols-[230px_minmax(0,1fr)]">
        <nav aria-label="Console" className="min-w-0 md:sticky md:top-20 md:self-start">
          <div className="flex gap-2 overflow-x-auto pb-1 md:block md:space-y-1 md:overflow-visible md:pb-0">
            <button type="button" onClick={() => setView({ page: "overview" })} className={navBtn(view.page === "overview")}>&#9638; Overview</button>
            <button type="button" onClick={() => setView({ page: "engine" })} className={navBtn(view.page === "engine")}>&#9881; Memory engine</button>
            <p className="hidden px-3 pt-4 text-[11px] font-bold uppercase tracking-wider text-muted md:block">Children</p>
            {data.children.map((c) => {
              const w = waiting(c.id);
              return (
                <button key={c.id} type="button" onClick={() => openChild(c.id)} className={navBtn(view.page === "child" && view.id === c.id)}>
                  <Avatar name={c.name} color={AVATAR_COLORS[c.id]} size="h-7 w-7 text-sm" />
                  <span className="flex-1 whitespace-nowrap">{c.name}</span>
                  {w > 0 && <span className="rounded-full bg-ship px-1.5 text-[10px] font-extrabold text-white">{w}</span>}
                </button>
              );
            })}
          </div>
        </nav>

        <main className="min-w-0">
          {view.page === "overview" && <Overview data={data} store={store} onOpenChild={openChild} />}
          {view.page === "engine" && <Engine data={data} store={store} act={act} />}
          {view.page === "child" && child && (
            <ChildView child={child} store={store} tab={view.tab} onTab={(tab) => setView({ page: "child", id: child.id, tab })} act={act} />
          )}
        </main>
      </div>
    </div>
  );
}
