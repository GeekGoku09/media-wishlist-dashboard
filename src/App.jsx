import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  CheckCircle2,
  Clapperboard,
  Circle,
  Layers3,
  Moon,
  Music2,
  Plus,
  Search,
  Sparkles,
  Sun,
  Trash2,
  Tv,
  UserRound,
} from "lucide-react";

/*
 * Media Wishlist Dashboard
 * Drop this file into a React app with Tailwind CSS and lucide-react installed.
 * To add a category, add its name to CATEGORIES. The rest of the dashboard is data-driven.
 */

// Add a category by adding one string here. Unknown categories get a sensible default icon.
export const CATEGORIES = [
  "Books",
  "Movies",
  "Anime",
  "Music",
  "K-Drama",
  "Series/TV Shows",
];

const CATEGORY_APPEARANCE = {
  Books: { icon: BookOpen, tint: "bg-amber-100 text-amber-800" },
  Movies: { icon: Clapperboard, tint: "bg-sky-100 text-sky-800" },
  Anime: { icon: Sparkles, tint: "bg-fuchsia-100 text-fuchsia-800" },
  Music: { icon: Music2, tint: "bg-violet-100 text-violet-800" },
  "K-Drama": { icon: Tv, tint: "bg-rose-100 text-rose-800" },
  "Series/TV Shows": { icon: Layers3, tint: "bg-emerald-100 text-emerald-800" },
};

const STATUSES = ["Want to Consume", "In Progress", "Completed"];
const PRIORITIES = ["Low", "Medium", "High"];
const STORAGE_KEY = "media-wishlist-dashboard-v1";
const THEME_KEY = "media-wishlist-dashboard-theme";

const STARTER_ITEMS = [
  {
    id: "starter-book",
    category: "Books",
    title: "The Left Hand of Darkness",
    creator: "Ursula K. Le Guin",
    status: "In Progress",
    priority: "High",
    notes: "Pick this back up on the next quiet weekend.",
  },
  {
    id: "starter-movie",
    category: "Movies",
    title: "Perfect Days",
    creator: "Wim Wenders",
    status: "Want to Consume",
    priority: "Medium",
    notes: "",
  },
  {
    id: "starter-anime",
    category: "Anime",
    title: "Frieren: Beyond Journey's End",
    creator: "Madhouse",
    status: "Want to Consume",
    priority: "High",
    notes: "A friend said to go in without reading anything first.",
  },
  {
    id: "starter-music",
    category: "Music",
    title: "Blue",
    creator: "Joni Mitchell",
    status: "Completed",
    priority: "Low",
    notes: "Finally listened all the way through. Beautiful.",
  },
  {
    id: "starter-drama",
    category: "K-Drama",
    title: "My Liberation Notes",
    creator: "",
    status: "Want to Consume",
    priority: "Medium",
    notes: "",
  },
  {
    id: "starter-series",
    category: "Series/TV Shows",
    title: "The Bear",
    creator: "Christopher Storer",
    status: "In Progress",
    priority: "High",
    notes: "Save the next episode for dinner.",
  },
];

const inputBase =
  "w-full rounded-xl border px-3.5 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10";

function getStoredItems() {
  if (typeof window === "undefined") return STARTER_ITEMS;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return STARTER_ITEMS;
    const value = JSON.parse(stored);
    return Array.isArray(value) ? value : STARTER_ITEMS;
  } catch {
    return STARTER_ITEMS;
  }
}

function getStoredTheme() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(THEME_KEY) === "dark";
  } catch {
    return false;
  }
}

function categoryAppearance(category) {
  return CATEGORY_APPEARANCE[category] || {
    icon: Layers3,
    tint: "bg-teal-100 text-teal-800",
  };
}

function CategoryNav({ activeCategory, onSelect, items, darkMode, compact = false }) {
  const panelText = darkMode ? "text-slate-300" : "text-slate-600";
  const activeStyle = darkMode
    ? "bg-[#263632] text-white ring-1 ring-white/5"
    : "bg-[#e7efeb] text-[#183a34]";

  return (
    <nav
      aria-label="Media categories"
      className={compact ? "flex gap-2 overflow-x-auto pb-1" : "space-y-1"}
    >
      {CATEGORIES.map((category) => {
        const Icon = categoryAppearance(category).icon;
        const active = activeCategory === category;
        const count = items.filter((item) => item.category === category).length;

        return (
          <button
            key={category}
            type="button"
            onClick={() => onSelect(category)}
            aria-current={active ? "page" : undefined}
            className={[
              "group flex shrink-0 items-center gap-3 rounded-xl text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500",
              compact ? "px-3.5 py-2.5" : "w-full px-3 py-2.5",
              active ? activeStyle : panelText + (darkMode ? " hover:bg-white/5" : " hover:bg-slate-100"),
            ].join(" ")}
          >
            <Icon size={18} strokeWidth={1.8} className={active ? "text-emerald-600" : "opacity-75"} />
            <span className="whitespace-nowrap">{category}</span>
            {!compact && (
              <span className="ml-auto text-xs tabular-nums opacity-55">{count}</span>
            )}
          </button>
        );
      })}
    </nav>
  );
}

function ItemCard({ item, onUpdate, onDelete, darkMode }) {
  const completed = item.status === "Completed";
  const card = darkMode
    ? "border-[#2b3a36] bg-[#17211f] hover:border-[#3a514a]"
    : "border-[#e4eae6] bg-white hover:border-[#cbd8d1]";
  const muted = darkMode ? "text-slate-400" : "text-slate-500";
  const selectStyle = darkMode
    ? "border-[#34433f] bg-[#1c2926] text-slate-200"
    : "border-[#e4eae6] bg-[#f8faf9] text-slate-700";
  const priorityStyle = darkMode
    ? selectStyle
    : {
        High: "border-rose-200 bg-rose-50 text-rose-700",
        Medium: "border-amber-200 bg-amber-50 text-amber-800",
        Low: "border-slate-200 bg-slate-100 text-slate-600",
      }[item.priority] || "border-slate-200 bg-slate-100 text-slate-600";

  return (
    <article
      className={[
        "group rounded-2xl border p-4 transition-colors sm:p-5",
        card,
        completed ? "opacity-80" : "",
      ].join(" ")}
    >
      <div className="flex items-start gap-3.5">
        <button
          type="button"
          onClick={() =>
            onUpdate(item.id, {
              status: completed ? "Want to Consume" : "Completed",
            })
          }
          aria-label={completed ? "Mark as not completed" : "Mark as completed"}
          title={completed ? "Mark as not completed" : "Mark as completed"}
          className={[
            "mt-0.5 shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
            completed ? "text-emerald-600" : "text-slate-300 hover:text-emerald-600",
          ].join(" ")}
        >
          {completed ? <CheckCircle2 size={22} /> : <Circle size={22} />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3
                className={[
                  "break-words font-serif text-lg font-semibold leading-snug sm:text-xl",
                  darkMode ? "text-slate-100" : "text-[#1b2c28]",
                  completed ? "line-through decoration-emerald-700/50" : "",
                ].join(" ")}
              >
                {item.title}
              </h3>
              <p className={["mt-1.5 flex items-center gap-1.5 text-sm", muted].join(" ")}>
                <UserRound size={14} />
                {item.creator || "Creator not added"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              aria-label={"Delete " + item.title}
              title="Delete item"
              className={[
                "rounded-lg p-2 opacity-70 transition hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100",
                darkMode ? "text-slate-400 hover:bg-rose-400/10" : "text-slate-400 hover:bg-rose-50",
              ].join(" ")}
            >
              <Trash2 size={16} />
            </button>
          </div>

          {item.notes && (
            <p
              className={[
                "mt-4 max-w-2xl whitespace-pre-wrap border-l-2 pl-3 text-sm leading-relaxed",
                darkMode ? "border-[#42645a] text-slate-300" : "border-[#bad4c8] text-slate-600",
              ].join(" ")}
            >
              {item.notes}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <label className="sr-only" htmlFor={"status-" + item.id}>
              Status for {item.title}
            </label>
            <select
              id={"status-" + item.id}
              value={item.status}
              onChange={(event) => onUpdate(item.id, { status: event.target.value })}
              className={[
                "max-w-full rounded-full border px-3 py-1.5 text-xs font-medium outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15",
                selectStyle,
              ].join(" ")}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>

            <label className="sr-only" htmlFor={"priority-" + item.id}>
              Priority for {item.title}
            </label>
            <select
              id={"priority-" + item.id}
              value={item.priority}
              onChange={(event) => onUpdate(item.id, { priority: event.target.value })}
              className={[
                "rounded-full border px-3 py-1.5 text-xs font-medium outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15",
                priorityStyle,
              ].join(" ")}
            >
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>{priority} priority</option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </article>
  );
}

function AddItemForm({ category, onAdd, darkMode }) {
  const [title, setTitle] = useState("");
  const [creator, setCreator] = useState("");
  const [status, setStatus] = useState("Want to Consume");
  const [priority, setPriority] = useState("Medium");
  const [notes, setNotes] = useState("");
  const formSurface = darkMode
    ? "border-[#2b3a36] bg-[#17211f]"
    : "border-[#e4eae6] bg-white";
  const labelColor = darkMode ? "text-slate-300" : "text-slate-700";
  const field = darkMode
    ? "border-[#34433f] bg-[#1c2926] text-slate-100 placeholder:text-slate-500"
    : "border-[#dce5e0] bg-white text-[#1b2c28] placeholder:text-slate-400";

  function handleSubmit(event) {
    event.preventDefault();
    if (!title.trim()) return;
    onAdd({
      title: title.trim(),
      creator: creator.trim(),
      status,
      priority,
      notes: notes.trim(),
    });
    setTitle("");
    setCreator("");
    setStatus("Want to Consume");
    setPriority("Medium");
    setNotes("");
  }

  return (
    <section className={["rounded-2xl border p-5 sm:p-6", formSurface].join(" ")}>
      <div className="mb-5 flex items-start gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e8f1ec] text-emerald-800">
          <Plus size={19} />
        </span>
        <div>
          <h2 className={["font-serif text-xl font-semibold", darkMode ? "text-white" : "text-[#1b2c28]"].join(" ")}>
            Add to your list
          </h2>
          <p className={["mt-0.5 text-sm", darkMode ? "text-slate-400" : "text-slate-500"].join(" ")}>
            Save something for later.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="new-title" className={["mb-1.5 block text-sm font-medium", labelColor].join(" ")}>
            Title <span className="text-rose-500">*</span>
          </label>
          <input
            id="new-title"
            required
            autoComplete="off"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What do you want to explore?"
            className={[inputBase, field].join(" ")}
          />
        </div>

        <div>
          <label htmlFor="new-creator" className={["mb-1.5 block text-sm font-medium", labelColor].join(" ")}>
            Creator <span className="font-normal opacity-60">(optional)</span>
          </label>
          <input
            id="new-creator"
            autoComplete="off"
            value={creator}
            onChange={(event) => setCreator(event.target.value)}
            placeholder="Author, director, artist..."
            className={[inputBase, field].join(" ")}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="new-status" className={["mb-1.5 block text-sm font-medium", labelColor].join(" ")}>
              Status
            </label>
            <select
              id="new-status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className={[inputBase, field].join(" ")}
            >
              {STATUSES.map((option) => <option key={option}>{option}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="new-priority" className={["mb-1.5 block text-sm font-medium", labelColor].join(" ")}>
              Priority
            </label>
            <select
              id="new-priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
              className={[inputBase, field].join(" ")}
            >
              {PRIORITIES.map((option) => <option key={option}>{option}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="new-notes" className={["mb-1.5 block text-sm font-medium", labelColor].join(" ")}>
            Notes <span className="font-normal opacity-60">(optional)</span>
          </label>
          <textarea
            id="new-notes"
            rows={3}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="A thought, a recommendation, where you left off..."
            className={[inputBase, field, "resize-y"].join(" ")}
          />
        </div>

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1d5147] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#17453d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
        >
          <Plus size={17} />
          Add to {category}
        </button>
      </form>
    </section>
  );
}

export default function MediaWishlistDashboard() {
  const [items, setItems] = useState(getStoredItems);
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0]);
  const [search, setSearch] = useState("");
  const [darkMode, setDarkMode] = useState(getStoredTheme);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // The dashboard still works for this session when storage is unavailable.
    }
  }, [items]);

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_KEY, darkMode ? "dark" : "light");
    } catch {
      // Theme preference is optional when storage is unavailable.
    }
  }, [darkMode]);

  useEffect(() => {
    if (!CATEGORIES.includes(activeCategory)) setActiveCategory(CATEGORIES[0]);
  }, [activeCategory]);

  const activeItems = useMemo(
    () => items.filter((item) => item.category === activeCategory),
    [items, activeCategory],
  );
  const completedCount = activeItems.filter((item) => item.status === "Completed").length;
  const progress = activeItems.length ? (completedCount / activeItems.length) * 100 : 0;
  const normalizedQuery = search.trim().toLowerCase();
  const visibleItems = activeItems.filter((item) =>
    [item.title, item.creator, item.notes, item.status, item.priority]
      .filter(Boolean)
      .some((value) => value.toLowerCase().includes(normalizedQuery)),
  );
  const Icon = categoryAppearance(activeCategory).icon;

  const page = darkMode
    ? "bg-[#101816] text-slate-100"
    : "bg-[#f2f5f3] text-[#1b2c28]";
  const sidebar = darkMode
    ? "border-[#293632] bg-[#141d1b]"
    : "border-[#e1e8e4] bg-[#fbfcfb]";
  const quiet = darkMode ? "text-slate-400" : "text-slate-500";
  const searchField = darkMode
    ? "border-[#34433f] bg-[#17211f] text-white placeholder:text-slate-500"
    : "border-[#dfe7e2] bg-white text-[#1b2c28] placeholder:text-slate-400";

  function addItem(newItem) {
    const id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : String(Date.now()) + "-" + Math.random().toString(36).slice(2);
    setItems((current) => [...current, { ...newItem, id, category: activeCategory }]);
  }

  function updateItem(id, changes) {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    );
  }

  function deleteItem(id) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  return (
    <div className={["min-h-screen", page].join(" ")}>
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className={["hidden w-[258px] shrink-0 flex-col border-r px-5 py-7 md:flex", sidebar].join(" ")}>
          <Brand darkMode={darkMode} />
          <div className="mt-12 mb-3 px-3 text-xs font-semibold text-slate-400">
            YOUR COLLECTION
          </div>
          <CategoryNav
            activeCategory={activeCategory}
            onSelect={setActiveCategory}
            items={items}
            darkMode={darkMode}
          />
          <div className={["mt-auto rounded-2xl p-4", darkMode ? "bg-[#1d2b27]" : "bg-[#edf3ef]"].join(" ")}>
            <div className="mb-2 flex items-center gap-2 text-emerald-700">
              <BookmarkMark />
              <span className={["text-sm font-semibold", darkMode ? "text-emerald-300" : "text-[#245b4e]"].join(" ")}>
                A little reminder
              </span>
            </div>
            <p className={["text-xs leading-relaxed", quiet].join(" ")}>
              Good things are worth remembering. Keep a note here for your future self.
            </p>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-5 sm:px-7 sm:py-7 lg:px-10">
          <div className="mb-6 flex items-center justify-between md:hidden">
            <Brand darkMode={darkMode} compact />
            <ThemeButton darkMode={darkMode} onToggle={() => setDarkMode((value) => !value)} />
          </div>

          <div className="mb-7 md:hidden">
            <CategoryNav
              compact
              activeCategory={activeCategory}
              onSelect={setActiveCategory}
              items={items}
              darkMode={darkMode}
            />
          </div>

          <header className="mb-7 flex flex-wrap items-start justify-between gap-5">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <span className={["flex h-9 w-9 items-center justify-center rounded-xl", categoryAppearance(activeCategory).tint].join(" ")}>
                  <Icon size={19} strokeWidth={1.8} />
                </span>
                <span className={["text-sm font-medium", quiet].join(" ")}>Your collection</span>
              </div>
              <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
                {activeCategory}
              </h1>
              <p className={["mt-2 max-w-xl text-sm leading-relaxed sm:text-base", quiet].join(" ")}>
                Keep track of the stories, sounds, and worlds you want to spend time with.
              </p>
            </div>
            <div className="hidden md:block">
              <ThemeButton darkMode={darkMode} onToggle={() => setDarkMode((value) => !value)} />
            </div>
          </header>

          <section
            aria-label="Category progress"
            className={[
              "mb-7 rounded-2xl border p-5 sm:flex sm:items-center sm:gap-8 sm:p-6",
              darkMode ? "border-[#2b3a36] bg-[#17211f]" : "border-[#e4eae6] bg-white",
            ].join(" ")}
          >
            <div className="mb-4 min-w-[185px] sm:mb-0">
              <p className={["text-sm", quiet].join(" ")}>Your progress</p>
              <p className="mt-1 font-serif text-2xl font-semibold">
                {completedCount}
                <span className={["ml-1.5 text-base font-normal", quiet].join(" ")}>
                  completed out of {activeItems.length}
                </span>
              </p>
            </div>
            <div className="flex-1">
              <div className={["mb-2 flex justify-between text-xs", quiet].join(" ")}>
                <span>{activeItems.length ? Math.round(progress) + "% complete" : "Your list is ready when you are"}</span>
                <span>{activeItems.length - completedCount} left</span>
              </div>
              <div
                role="progressbar"
                aria-label={activeCategory + " completion"}
                aria-valuenow={completedCount}
                aria-valuemin={0}
                aria-valuemax={activeItems.length || 1}
                className={["h-2.5 overflow-hidden rounded-full", darkMode ? "bg-[#293632]" : "bg-[#e9efeb]"].join(" ")}
              >
                <div
                  className="h-full rounded-full bg-[#5f927c] transition-[width] duration-500"
                  style={{ width: progress + "%" }}
                />
              </div>
            </div>
            <div className={["mt-4 flex items-center gap-2 text-sm sm:mt-0", quiet].join(" ")}>
              <span className="font-semibold tabular-nums">{activeItems.length}</span>
              <span>saved</span>
            </div>
          </section>

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
            <section aria-labelledby="list-heading" className="min-w-0">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 id="list-heading" className="font-serif text-2xl font-semibold">On your list</h2>
                  <p className={["mt-1 text-sm", quiet].join(" ")}>
                    {visibleItems.length} {visibleItems.length === 1 ? "item" : "items"}
                    {normalizedQuery ? " matching your search" : ""}
                  </p>
                </div>
                <label className="relative block w-full sm:w-[260px]">
                  <span className="sr-only">Search {activeCategory}</span>
                  <Search size={17} className={["pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2", quiet].join(" ")} />
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search this category..."
                    className={[inputBase, searchField, "pl-10"].join(" ")}
                  />
                </label>
              </div>

              {visibleItems.length > 0 ? (
                <div className="space-y-3">
                  {visibleItems.map((item) => (
                    <ItemCard
                      key={item.id}
                      item={item}
                      onUpdate={updateItem}
                      onDelete={deleteItem}
                      darkMode={darkMode}
                    />
                  ))}
                </div>
              ) : (
                <div
                  className={[
                    "rounded-2xl border border-dashed px-5 py-14 text-center",
                    darkMode ? "border-[#34433f] bg-[#17211f]/60" : "border-[#cddbd3] bg-white/70",
                  ].join(" ")}
                >
                  <span className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e8f1ec] text-emerald-800">
                    {normalizedQuery ? <Search size={20} /> : <Icon size={21} />}
                  </span>
                  <h3 className="font-serif text-lg font-semibold">
                    {normalizedQuery ? "Nothing found" : "A fresh page"}
                  </h3>
                  <p className={["mx-auto mt-1 max-w-sm text-sm leading-relaxed", quiet].join(" ")}>
                    {normalizedQuery
                      ? "Try another title, creator, status, or note."
                      : "Add something you have been meaning to read, watch, or hear."}
                  </p>
                </div>
              )}
            </section>

            <div className="xl:sticky xl:top-7">
              <AddItemForm category={activeCategory} onAdd={addItem} darkMode={darkMode} />
              <p className={["mt-3 px-1 text-xs leading-relaxed", quiet].join(" ")}>
                Your list is saved in this browser automatically.
              </p>
            </div>
          </div>

          <footer className={["mt-12 border-t pt-5 text-xs", darkMode ? "border-[#293632] text-slate-500" : "border-[#dfe7e2] text-slate-400"].join(" ")}>
            A quieter way to remember what you want to experience.
          </footer>
        </main>
      </div>
    </div>
  );
}

function Brand({ darkMode, compact = false }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-[#1d5147] text-[#eef6c9] shadow-sm">
        <BookmarkMark />
      </span>
      <span>
        <span className={["block font-serif text-lg font-semibold leading-none", darkMode ? "text-white" : "text-[#1b2c28]"].join(" ")}>
          little shelf
        </span>
        {!compact && <span className="mt-1 block text-xs text-slate-400">your media wishlist</span>}
      </span>
    </div>
  );
}

function BookmarkMark() {
  return (
    <svg width="18" height="20" viewBox="0 0 18 20" fill="none" aria-hidden="true">
      <path
        d="M4 2.5h10a1.5 1.5 0 0 1 1.5 1.5v14l-6.5-3.8L2.5 18V4A1.5 1.5 0 0 1 4 2.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M6 6h6M6 9h6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function ThemeButton({ darkMode, onToggle }) {
  const Icon = darkMode ? Sun : Moon;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={"Switch to " + (darkMode ? "light" : "dark") + " mode"}
      className={[
        "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500",
        darkMode
          ? "border-[#34433f] bg-[#17211f] text-slate-200 hover:bg-[#202e2a]"
          : "border-[#dfe7e2] bg-white text-slate-700 hover:bg-slate-50",
      ].join(" ")}
    >
      <Icon size={16} />
      <span>{darkMode ? "Light mode" : "Dark mode"}</span>
    </button>
  );
}
