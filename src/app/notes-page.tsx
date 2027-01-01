"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type MouseEvent as ReactMouseEvent } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, Bold, Check, FileText, List, ListOrdered, MoreHorizontal, Pencil, Trash2, Underline } from "lucide-react";
import { getSupabase } from "@/lib/supabase";

type Note = { id: string; user_id: string; title: string; content_html: string; created_at: string; updated_at: string };
type Props = { userId: string; lang: "so" | "en"; dark: boolean };
const supabase = getSupabase();

// Keep a per-user in-memory cache so returning to Notes is instant.
// A background refresh still checks Supabase for changes.
const notesCache = new Map<string, Note[]>();
type NotesResult = { data: Note[] | null; error: { message: string } | null };
const notesRequests = new Map<string, PromiseLike<NotesResult>>();

function safeHtml(input: string) {
  if (typeof window === "undefined") return input;
  const doc = new DOMParser().parseFromString(input, "text/html");
  const allowed = new Set(["P", "DIV", "BR", "B", "STRONG", "I", "EM", "U", "UL", "OL", "LI", "SPAN", "FONT", "HR"]);
  const clean = (node: Node) => {
    Array.from(node.childNodes).forEach(child => {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as HTMLElement;
        if (!allowed.has(el.tagName)) {
          clean(el);
          const parent = el.parentNode;
          if (parent) {
            while (el.firstChild) parent.insertBefore(el.firstChild, el);
            parent.removeChild(el);
          }
          return;
        }
        Array.from(el.attributes).forEach(attr => {
          if (el.tagName === "SPAN" && attr.name === "style" && /^color:\s*(#[0-9a-f]{3,8}|rgb\([\d\s,%]+\))\s*;?$/i.test(attr.value)) return;
          if (el.tagName === "FONT" && attr.name === "color" && /^#[0-9a-f]{3,8}$/i.test(attr.value)) return;
          if (el.tagName === "FONT" && attr.name === "size" && /^[1-7]$/.test(attr.value)) return;
          el.removeAttribute(attr.name);
        });
        clean(el);
      } else if (child.nodeType !== Node.TEXT_NODE) child.remove();
    });
  };
  clean(doc.body);
  return doc.body.innerHTML;
}

export default function NotesPage({ userId, lang, dark }: Props) {
  const so = lang === "so";
  const [notes, setNotes] = useState<Note[]>(() => notesCache.get(userId) || []);
  const [loading, setLoading] = useState(() => !notesCache.has(userId));
  const [editing, setEditing] = useState(false);
  const [current, setCurrent] = useState<Note | null>(null);
  const [title, setTitle] = useState("");
  const [html, setHtml] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [formatState, setFormatState] = useState({ bold: false, underline: false, ul: false, ol: false });
  const [selectedFontSize, setSelectedFontSize] = useState<string | null>(null);
  const [keyboardInset, setKeyboardInset] = useState(0);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const editorRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const toolbarInteractionRef = useRef(false);

  const load = useCallback(async () => {
    if (!supabase) { setMessage("Notes service is unavailable."); setLoading(false); return; }
    // Reuse an in-flight request when the page mounts more than once quickly.
    let request: PromiseLike<NotesResult>;
    const existingRequest = notesRequests.get(userId);
    if (existingRequest) {
      request = existingRequest;
    } else {
      const newRequest = supabase.from("notes")
        .select("id,user_id,title,content_html,created_at,updated_at")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false })
        .then(({ data, error }) => ({ data: (data || null) as Note[] | null, error: error ? { message: error.message } : null }));
      request = newRequest;
      notesRequests.set(userId, newRequest);
    }
    try {
      const { data, error } = await request;
      if (error) setMessage(error.message);
      else {
        const fresh = data || [];
        notesCache.set(userId, fresh);
        setNotes(fresh);
        setMessage("");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load notes. Check your connection.");
    } finally {
      if (notesRequests.get(userId) === request) notesRequests.delete(userId);
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    // Show cached notes immediately, then refresh quietly in the background.
    const cached = notesCache.get(userId);
    if (cached) {
      setNotes(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }
    void load();
  }, [load, userId]);
  useEffect(() => {
    if (editing && editorRef.current) editorRef.current.innerHTML = html;
  }, [editing, current?.id]);

  const resetToolbar = () => { savedRangeRef.current = null; toolbarInteractionRef.current = false; setSelectedFontSize(null); setFormatState({ bold: false, underline: false, ul: false, ol: false }); };
  const beginNew = () => { resetToolbar(); setCurrent(null); setTitle(""); setHtml(""); setEditing(true); setMenuOpen(false); };
  const openNote = (note: Note) => { resetToolbar(); setCurrent(note); setTitle(note.title); setHtml(note.content_html || ""); setEditing(false); setMenuOpen(false); };
  const editNote = () => { if (!current) return; resetToolbar(); setHtml(current.content_html || ""); setTitle(current.title); setEditing(true); setMenuOpen(false); };
  const cancel = () => { resetToolbar(); setEditing(false); setCurrent(null); setMenuOpen(false); };
  const save = async () => {
    if (!supabase || busy) return;
    const cleanTitle = title.trim() || (so ? "Qoraal aan cinwaan lahayn" : "Untitled Note");
    const cleanContent = safeHtml(editorRef.current?.innerHTML || html);
    setBusy(true); setMessage("");
    const payload = { user_id: userId, title: cleanTitle, content_html: cleanContent };
    const result = current
      ? await supabase.from("notes").update(payload).eq("id", current.id).eq("user_id", userId).select().single()
      : await supabase.from("notes").insert(payload).select().single();
    if (result.error) setMessage(result.error.message);
    else {
      const saved = result.data as Note;
      const cached = notesCache.get(userId);
      if (cached) {
        const updated = [saved, ...cached.filter(note => note.id !== saved.id)]
          .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
        notesCache.set(userId, updated);
        setNotes(updated);
      }
      resetToolbar(); setCurrent(saved); setTitle(saved.title); setHtml(saved.content_html); setEditing(false);
      await load();
    }
    setBusy(false);
  };
  const remove = async () => {
    if (!current || !supabase || !window.confirm(so ? "Ma tirtiraysaa qoraalkan?" : "Delete this note?")) return;
    const { error } = await supabase.from("notes").delete().eq("id", current.id).eq("user_id", userId);
    if (error) setMessage(error.message);
    else {
      const updated = (notesCache.get(userId) || notes).filter(note => note.id !== current.id);
      notesCache.set(userId, updated);
      setNotes(updated);
      setCurrent(null); setEditing(false); setMenuOpen(false);
      await load();
    }
  };
  const syncFormatState = () => {
    if (!toolbarInteractionRef.current) return;
    setFormatState({ bold: document.queryCommandState("bold"), underline: document.queryCommandState("underline"), ul: document.queryCommandState("insertUnorderedList"), ol: document.queryCommandState("insertOrderedList") });
  };
  useEffect(() => {
    const update = () => { if (editing && editorRef.current && document.activeElement === editorRef.current) syncFormatState(); };
    document.addEventListener("selectionchange", update);
    return () => document.removeEventListener("selectionchange", update);
  }, [editing]);
  const captureEditorSelection = (event: ReactPointerEvent | ReactMouseEvent) => {
    // Keep focus in the contentEditable. On iOS, letting the toolbar button
    // take focus loses the caret and makes repeated toggles unreliable.
    event.preventDefault();
    const selection = window.getSelection();
    if (selection?.rangeCount && editorRef.current?.contains(selection.anchorNode)) {
      savedRangeRef.current = selection.getRangeAt(0).cloneRange();
    }
  };
  const command = (name: string, value?: string) => {
    const editor = editorRef.current;
    if (!editor) return;

    // iOS Safari drops the caret when a toolbar control receives a tap.
    // Re-focus the editor first, then restore the exact saved range.
    editor.focus({ preventScroll: true });
    const selection = window.getSelection();
    const saved = savedRangeRef.current;
    if (selection && saved && editor.contains(saved.startContainer) && editor.contains(saved.endContainer)) {
      selection.removeAllRanges();
      selection.addRange(saved);
    }

    // Keep formatting commands isolated: font-size must never toggle bold,
    // and each command operates only on the restored caret/selection.
    toolbarInteractionRef.current = true;
    document.execCommand(name, false, value);
    const nextSelection = window.getSelection();
    if (nextSelection?.rangeCount && editor.contains(nextSelection.anchorNode)) {
      savedRangeRef.current = nextSelection.getRangeAt(0).cloneRange();
    }
    const nextHtml = editor.innerHTML;
    setHtml(nextHtml);
    requestAnimationFrame(() => {
      if (editorRef.current === editor) syncFormatState();
    });
  };
  useEffect(() => {
    if (!editing || typeof window === "undefined" || !window.visualViewport) { setKeyboardInset(0); return; }
    const viewport = window.visualViewport;
    let frame = 0;
    let lastInset = -1;
    let lastTop = -1;
    const update = () => {
      // Coalesce viewport events to one lightweight update per animation frame.
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const inset = Math.max(0, window.innerHeight - viewport.height);
        const nextInset = inset > 100 ? inset : 0;
        if (Math.abs(nextInset - lastInset) > 1) {
          lastInset = nextInset;
          setKeyboardInset(nextInset);
        }
        const top = Math.max(0, viewport.offsetTop + viewport.height - 54);
        if (Math.abs(top - lastTop) > 1) {
          lastTop = top;
          document.documentElement.style.setProperty("--notes-toolbar-top", `${top}px`);
        }
      });
    };
    update();
    viewport.addEventListener("resize", update, { passive: true });
    viewport.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [editing]);
  const visible = notes.filter(n => n.title.toLowerCase().includes(search.toLowerCase()));
  const dateText = (value: string) => new Intl.DateTimeFormat(so ? "so" : "en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));

  return <section className="notes-page">
    {editing ? <>
      <div className="notes-editor-header">
        <button className="notes-round-button" onClick={cancel} aria-label={so ? "Dib u noqo" : "Back"}><ArrowLeft size={22}/></button>
        <div className="notes-header-actions">
          <button className="notes-save-button" onClick={() => void save()} disabled={busy} aria-label={so ? "Kaydi" : "Save"}>{busy ? "…" : <Check size={25}/>}</button>
        </div>
      </div>
      <input className="notes-title-input" value={title} onChange={e => setTitle(e.target.value)} placeholder={so ? "Cinwaanka" : "Title"} maxLength={160}/>
      <div ref={editorRef} className="notes-rich-editor" style={{ "--notes-keyboard-inset": `${keyboardInset}px` } as React.CSSProperties} contentEditable suppressContentEditableWarning data-placeholder={so ? "Qoraalkaaga halkan ku qor..." : "Start writing..."} onInput={e => setHtml(e.currentTarget.innerHTML)} onKeyUp={() => { toolbarInteractionRef.current = true; setHtml(editorRef.current?.innerHTML || ""); syncFormatState(); }} onPointerUp={() => { toolbarInteractionRef.current = true; syncFormatState(); }} onMouseUp={syncFormatState} />
      {typeof document !== "undefined" ? createPortal(
<div className={`notes-toolbar${keyboardInset > 0 ? " keyboard-open" : ""}`} style={{ "--notes-keyboard-inset": `${keyboardInset}px` } as React.CSSProperties} role="toolbar" aria-label="Text formatting">
  <div className="notes-toolbar-scroll">
    
    <button onPointerDown={captureEditorSelection} onClick={() => { command("fontSize", "3"); setSelectedFontSize("3"); }} aria-pressed={selectedFontSize === "3"} className={`notes-size-button${selectedFontSize === "3" ? " is-active" : ""}`} aria-label="Font size A1">A1</button>
    <button onPointerDown={captureEditorSelection} onClick={() => { command("fontSize", "4"); setSelectedFontSize("4"); }} aria-pressed={selectedFontSize === "4"} className={`notes-size-button${selectedFontSize === "4" ? " is-active" : ""}`} aria-label="Font size A2">A2</button>
    <button onPointerDown={captureEditorSelection} onClick={() => { command("fontSize", "5"); setSelectedFontSize("5"); }} aria-pressed={selectedFontSize === "5"} className={`notes-size-button${selectedFontSize === "5" ? " is-active" : ""}`} aria-label="Font size A3">A3</button>
    <button className={formatState.bold ? "is-active" : ""} aria-pressed={formatState.bold} onPointerDown={captureEditorSelection} onClick={() => command("bold")} aria-label="Bold"><Bold size={19}/></button>
    <button className={formatState.underline ? "is-active" : ""} aria-pressed={formatState.underline} onPointerDown={captureEditorSelection} onClick={() => command("underline")} aria-label="Underline"><Underline size={18}/></button>
    <button className={formatState.ul ? "is-active" : ""} aria-pressed={formatState.ul} onPointerDown={captureEditorSelection} onClick={() => command("insertUnorderedList")} aria-label="Bulleted list"><List size={19}/></button>
    <button className={formatState.ol ? "is-active" : ""} aria-pressed={formatState.ol} onPointerDown={captureEditorSelection} onClick={() => command("insertOrderedList")} aria-label="Numbered list"><ListOrdered size={19}/></button>
    <button onPointerDown={captureEditorSelection} onClick={() => command("insertHorizontalRule")} aria-label="Insert line"><span className="notes-line-icon">—</span></button>
  </div>
</div>
      , document.body) : null}

    </> : current ? <>
      <div className="notes-view-header">
        <button className="notes-round-button" onClick={() => setCurrent(null)} aria-label={so ? "Dib ugu noqo qoraallada" : "Back to notes"}><ArrowLeft size={22}/></button>
        <div className="notes-header-actions">
          <div className="notes-menu-wrap"><button className="notes-round-button" onClick={() => setMenuOpen(v => !v)} aria-label="More options"><MoreHorizontal size={22}/></button>
            {menuOpen && <div className="notes-popover"><button onClick={editNote}><Pencil size={15}/>{so ? "Wax ka beddel" : "Edit"}</button><button className="danger" onClick={() => void remove()}><Trash2 size={15}/>{so ? "Tirtir" : "Delete"}</button></div>}
          </div>
        </div>
      </div>
      <article className="notes-reading">
        <h1>{current.title}</h1>
        <p className="notes-meta">{so ? "La beddelay" : "Edited"} {dateText(current.updated_at || current.created_at)}</p>
        <div className="notes-rendered-content" dangerouslySetInnerHTML={{ __html: safeHtml(current.content_html || "") }}/>
      </article>
    </> : <>
      <div className="notes-list-heading"><div><h1>{so ? "Notes" : "Notes"}</h1><p>{notes.length} {so ? "qoraal" : notes.length === 1 ? "note" : "notes"}</p></div><button className="notes-create-button" onClick={beginNew}><Pencil size={16}/>{so ? "Create Note" : "Create Note"}</button></div>
      <label className="notes-search"><FileText size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder={so ? "Raadi qoraal" : "Search"}/></label>
      {message && <p className="notes-message">{message}</p>}
      {loading ? <div className="notes-empty">{so ? "Sug..." : "Loading notes…"}</div> : !visible.length ? <div className="notes-empty"><FileText size={27}/><b>{search ? (so ? "Waxba lama helin" : "No notes found") : (so ? "Weli qoraal ma lihid" : "No notes yet")}</b><span>{so ? "Abuur qoraalkaaga koowaad." : "Create your first note."}</span></div> :
        <div className="notes-list">{visible.map(note => <button className="notes-list-item" key={note.id} onClick={() => openNote(note)}><b>{note.title}</b><span><time>{dateText(note.created_at)}</time></span></button>)}</div>}
    </>}
    {message && editing && <p className="notes-message notes-editor-message">{message}</p>}
  </section>;
}
