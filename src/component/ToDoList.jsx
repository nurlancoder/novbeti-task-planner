import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { DndContext, closestCenter, PointerSensor, KeyboardSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, useSortable, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Stats from "./Stats";
import {
  addTodo, toggleTodo, editTodo, deleteTodo, undoDelete, dismissUndo, clearDone, reorderTodos,
} from "../redux/action";
import "./ToDoList.css";

const PRIORITY = { high: "Yüksək", mid: "Orta", low: "Aşağı" };
const CATS = {
  work: ["İş", "#3d4bff"], personal: ["Şəxsi", "#12b886"],
  study: ["Təhsil", "#a45bff"], shop: ["Alış-veriş", "#ff8a3d"],
};
const catOf = (k) => CATS[k] ?? CATS.personal;
const RANK = { high: 0, mid: 1, low: 2 };
const FILTERS = [["all", "Hamısı"], ["active", "Aktiv"], ["done", "Tamamlanmış"]];
const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avqust", "sentyabr", "oktyabr", "noyabr", "dekabr"];
const WEEKDAYS = ["bazar", "bazar ertəsi", "çərşənbə axşamı", "çərşənbə", "cümə axşamı", "cümə", "şənbə"];

const todayStr = () =>
  new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

const formatDate = (date) => `${date.getDate()} ${MONTHS[date.getMonth()]}`;

const dueInfo = (due, done) => {
  if (!due) return null;
  const diff = Math.round((new Date(due) - new Date(todayStr())) / 864e5);
  const label =
    diff === 0 ? "Bu gün" : diff === 1 ? "Sabah" : diff === -1 ? "Dünən"
    : formatDate(new Date(`${due}T00:00:00`));
  return { label, late: diff < 0 && !done, soon: diff === 0 && !done };
};

const greeting = () => {
  const h = new Date().getHours();
  return h < 6 ? "Gecəniz xeyir" : h < 12 ? "Sabahınız xeyir" : h < 18 ? "Gününüz xeyir" : "Axşamınız xeyir";
};

const Icon = ({ d, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const ICONS = {
  plus: "M12 5v14M5 12h14",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  edit: "M4 20h4L19 9l-4-4L4 16v4z",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
  moon: "M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z",
  bell: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0",
  grip: "M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01",
  cal: "M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4",
};

function Ring({ done, total }) {
  const pct = total ? done / total : 0;
  const C = 2 * Math.PI * 38;
  return (
    <div className="ring" role="img" aria-label={`${done} / ${total} tamamlanıb`}>
      <svg viewBox="0 0 90 90">
        <circle className="ring-bg" cx="45" cy="45" r="38" />
        <circle className="ring-fg" cx="45" cy="45" r="38"
          strokeDasharray={C} strokeDashoffset={C * (1 - pct)} />
      </svg>
      <strong>{Math.round(pct * 100)}<small>%</small></strong>
    </div>
  );
}

function Item({ todo, leaving, sortable, onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false);
  const due = dueInfo(todo.due, todo.done);
  const [cname, ccolor] = catOf(todo.category);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: todo.id, disabled: !sortable });
  const save = (v) => { setEditing(false); if (v.trim() && v.trim() !== todo.text) onEdit(todo.id, v); };

  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`item p-${todo.priority}${todo.done ? " is-done" : ""}${leaving ? " leaving" : ""}${isDragging ? " dragging" : ""}`}>
      {sortable && (
        <button className="handle" {...attributes} {...listeners} aria-label="Sıranı dəyişmək üçün sürüşdür">
          <Icon d={ICONS.grip} size={20} />
        </button>
      )}
      <button className="check" onClick={() => onToggle(todo.id)} aria-pressed={todo.done}
        aria-label={todo.done ? "Tamamlanmanı geri al" : "Tamamlandı kimi işarələ"}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      </button>
      <div className="body">
        {editing ? (
          <input className="edit" autoFocus defaultValue={todo.text} maxLength={140}
            aria-label="Tapşırığı redaktə et"
            onBlur={(e) => save(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") save(e.target.value); if (e.key === "Escape") setEditing(false); }} />
        ) : (
          <span className="text" onDoubleClick={() => setEditing(true)}>{todo.text}</span>
        )}
        <div className="meta">
          <span className="tag">{PRIORITY[todo.priority]} prioritet</span>
          <span className="cat" style={{ "--cc": ccolor }}>{cname}</span>
          {due && <span className={`due${due.late ? " late" : due.soon ? " soon" : ""}`}>
            <Icon d={ICONS.cal} size={13} />{due.late ? "Gecikib · " : ""}{due.label}
          </span>}
        </div>
      </div>
      <div className="actions">
        <button onClick={() => setEditing(true)} aria-label="Redaktə et"><Icon d={ICONS.edit} /></button>
        <button className="danger" onClick={() => onDelete(todo.id)} aria-label="Sil"><Icon d={ICONS.trash} /></button>
      </div>
    </li>
  );
}

export default function ToDoList() {
  const dispatch = useDispatch();
  const todos = useSelector((s) => s.todos);
  const lastDeleted = useSelector((s) => s.lastDeleted);

  const [text, setText] = useState("");
  const [priority, setPriority] = useState("mid");
  const [due, setDue] = useState("");
  const [category, setCategory] = useState("personal");
  const [catFilter, setCatFilter] = useState("all");
  const [view, setView] = useState("tasks");
  const [notice, setNotice] = useState("");
  const [notify, setNotify] = useState(() => {
    try { return localStorage.getItem("novbeti.notify") === "1"; } catch { return false; }
  });
  const seen = useRef(new Set());
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("manual");
  const [query, setQuery] = useState("");
  const [leaving, setLeaving] = useState([]);
  const [now, setNow] = useState(() => new Date());
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("novbeti.theme") ||
        (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    } catch { return "light"; }
  });
  const inputRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("novbeti.theme", theme); } catch { /* ignore */ }
  }, [theme]);

  useEffect(() => {
    if (!lastDeleted) return;
    const t = setTimeout(() => dispatch(dismissUndo()), 5000);
    return () => clearTimeout(t);
  }, [lastDeleted, dispatch]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 5000);
    return () => clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    if (!notify) return;
    const check = () => {
      const due = todos.filter((t) => !t.done && t.due && t.due <= todayStr() && !seen.current.has(t.id));
      if (!due.length) return;
      due.forEach((t) => seen.current.add(t.id));
      const msg = due.length === 1 ? `${due[0].text} — vaxtı çatıb` : `${due.length} tapşırığın vaxtı çatıb`;
      setNotice(msg);
      if ("Notification" in window && Notification.permission === "granted") new Notification("Növbəti", { body: msg });
    };
    check();
    const i = setInterval(check, 60000);
    return () => clearInterval(i);
  }, [notify, todos]);

  const toggleNotify = async () => {
    const next = !notify;
    if (next && "Notification" in window && Notification.permission === "default") {
      try { await Notification.requestPermission(); } catch { /* ignore */ }
    }
    setNotify(next);
    try { localStorage.setItem("novbeti.notify", next ? "1" : "0"); } catch { /* ignore */ }
    setNotice(next ? "Xatırlatmalar aktivdir" : "Xatırlatmalar söndürüldü");
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const done = todos.filter((t) => t.done).length;
  const left = todos.length - done;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = todos.filter((t) =>
      (filter === "all" || (filter === "done") === t.done) &&
      (catFilter === "all" || catOf(t.category) === CATS[catFilter]) && t.text.toLowerCase().includes(q));
    if (sort === "priority") list.sort((a, b) => RANK[a.priority] - RANK[b.priority] || b.createdAt - a.createdAt);
    if (sort === "due") list.sort((a, b) => (a.due || "9") .localeCompare(b.due || "9") || b.createdAt - a.createdAt);
    return list;
  }, [todos, filter, catFilter, sort, query]);

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return inputRef.current?.focus();
    dispatch(addTodo({ text, priority, due, category }));
    setText(""); setDue(""); inputRef.current?.focus();
  };

  const remove = (id) => {
    setLeaving((l) => [...l, id]);
    setTimeout(() => { dispatch(deleteTodo(id)); setLeaving((l) => l.filter((x) => x !== id)); }, 260);
  };

  const sortable = sort === "manual" && filter === "all" && catFilter === "all" && !query.trim();
  const onDragEnd = ({ active, over }) => { if (over && active.id !== over.id) dispatch(reorderTodos(active.id, over.id)); };

  const timeLabel = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const dateLabel = `${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}, ${WEEKDAYS[now.getDay()]} · ${timeLabel}`;
  const emptyMsg = todos.length === 0
    ? ["Hələ heç bir tapşırıq yoxdur", "Yuxarıdakı sahəyə ilk işinizi yazın və Enter basın."]
    : ["Heç nə tapılmadı", "Axtarışı və ya filtri dəyişin."];

  return (
    <main className="app">
      <header className="hero">
        <div className="hero-text">
          <p className="date">{dateLabel}</p>
          <h1>{greeting()}</h1>
          <p className="summary">
            {todos.length === 0 ? "Gününüzü planlamağa başlayın."
              : left === 0 ? "Bütün tapşırıqlar tamamdır. Əla iş!"
              : `${left} tapşırıq sizi gözləyir, ${done} tamamlanıb.`}
          </p>
        </div>
        <Ring done={done} total={todos.length} />
        <div className="tools">
        <button className={`theme${notify ? " active" : ""}`} onClick={toggleNotify} aria-pressed={notify}
          aria-label="Xatırlatmalar"><Icon d={ICONS.bell} /></button>
        <button className="theme" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label={theme === "dark" ? "Açıq rejim" : "Tünd rejim"}>
          <Icon d={theme === "dark" ? ICONS.sun : ICONS.moon} />
        </button>
        </div>
      </header>

      <nav className="views" aria-label="Bölmələr">
        {[["tasks", "Tapşırıqlar"], ["stats", "Statistika"]].map(([k, v]) => (
          <button key={k} className={view === k ? "on" : ""} aria-current={view === k} onClick={() => setView(k)}>{v}</button>
        ))}
      </nav>

      {view === "stats" ? <Stats todos={todos} CATS={CATS} /> : <>
      <form className="card composer" onSubmit={submit}>
        <div className="row">
          <input ref={inputRef} value={text} maxLength={140} onChange={(e) => setText(e.target.value)}
            placeholder="Nə etməlisiniz?" aria-label="Yeni tapşırıq" />
          <button className="add" type="submit" aria-label="Əlavə et"><Icon d={ICONS.plus} /><span>Əlavə et</span></button>
        </div>
        <div className="row opts">
          <div className="seg" role="radiogroup" aria-label="Prioritet">
            {Object.entries(PRIORITY).map(([k, v]) => (
              <button type="button" key={k} role="radio" aria-checked={priority === k}
                className={`pri-${k}${priority === k ? " on" : ""}`} onClick={() => setPriority(k)}>{v}</button>
            ))}
          </div>
          <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Kateqoriya" className="cat-select">
            {Object.entries(CATS).map(([k, [n]]) => <option key={k} value={k}>{n}</option>)}
          </select>
          <label className="date-pick"><Icon d={ICONS.cal} size={16} />
            <input type="date" value={due} min={todayStr()} onChange={(e) => setDue(e.target.value)} aria-label="Son tarix" />
          </label>
        </div>
      </form>

      <section className="card list-card">
        <div className="toolbar">
          <label className="search"><Icon d={ICONS.search} size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Axtar" aria-label="Tapşırıq axtar" />
          </label>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sıralama">
            <option value="manual">Əl ilə sıra</option>
            <option value="new">Ən yeni</option>
            <option value="priority">Prioritetə görə</option>
            <option value="due">Tarixə görə</option>
          </select>
        </div>
        <div className="chips" aria-label="Kateqoriya filtri">
          {[["all", ["Bütün kateqoriyalar", "var(--ink)"]], ...Object.entries(CATS)].map(([k, [n, c]]) => (
            <button key={k} className={catFilter === k ? "on" : ""} style={{ "--cc": c }} onClick={() => setCatFilter(k)}>{n}</button>
          ))}
        </div>
        <div className="tabs" role="tablist">
          {FILTERS.map(([k, v]) => (
            <button key={k} role="tab" aria-selected={filter === k} className={filter === k ? "on" : ""}
              onClick={() => setFilter(k)}>{v}
              <em>{k === "all" ? todos.length : k === "active" ? left : done}</em></button>
          ))}
        </div>

        {visible.length ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={visible.map((t) => t.id)} strategy={verticalListSortingStrategy}>
              <ul className="list">
                {visible.map((t) => (
                  <Item key={t.id} todo={t} sortable={sortable} leaving={leaving.includes(t.id)}
                    onToggle={(id) => dispatch(toggleTodo(id))} onDelete={remove}
                    onEdit={(id, v) => dispatch(editTodo(id, v))} />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        ) : (
          <div className="empty"><div className="empty-art" aria-hidden="true"><i /><i /><i /></div>
            <h2>{emptyMsg[0]}</h2><p>{emptyMsg[1]}</p></div>
        )}

        {done > 0 && (
          <footer className="foot">
            <span>{done} tamamlanmış tapşırıq</span>
            <button onClick={() => dispatch(clearDone())}>Tamamlananları təmizlə</button>
          </footer>
        )}
      </section>
      </>}

      {notice && <div className="notice" role="status" key={notice}>{notice}</div>}
      {lastDeleted && (
        <div className="toast" role="status" key={lastDeleted.todo.id}>
          <span>Tapşırıq silindi</span>
          <button onClick={() => dispatch(undoDelete())}>Geri qaytar</button>
        </div>
      )}
    </main>
  );
}
