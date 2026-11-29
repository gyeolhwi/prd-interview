"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { KIND_LABEL, PASS, UNKNOWN, confirmOf, key, remaining, settled, stageAvg, stagesOf, type Kind, type Session } from "@/lib/engine.ts";

type View = Session & { markdown: string };
type Summary = Pick<Session, "id" | "kind" | "idea" | "status" | "stage" | "createdAt"> & { answered: number };
const when = (iso: string) => new Date(iso).toLocaleString("ko-KR", { month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" });

const KIND_COPY: Record<Kind, { label: string; hint: string; placeholder: string }> = {
  new: { label: "어떤 걸 만들고 싶으세요?", hint: "처음 만드는 서비스나 기능", placeholder: "예: 동네 중고거래 앱 만들고 싶어" },
  maintenance: { label: "무엇을 바꾸고 싶으세요?", hint: "이미 있는 서비스를 고치거나 바꾸는 요청", placeholder: "예: 주문 목록에서 취소한 주문도 보이게 해 주세요" },
};

async function call(url: string, body?: object) {
  const r = await fetch(url, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : undefined);
  const j = await r.json();
  if (!r.ok) throw new Error(j.error ?? r.statusText);
  return j;
}

export default function Page() {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => setId(new URLSearchParams(location.search).get("id")), []);
  return <main className={id ? "flow" : undefined}>{id ? <Interview id={id} /> : <Home />}</main>;
}

function Home() {
  const [idea, setIdea] = useState("");
  const [kind, setKind] = useState<Kind>("new");
  const [list, setList] = useState<Summary[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => { call("/api/sessions").then(setList).catch((e) => setErr(e.message)); }, []);
  const start = async () => {
    setBusy(true);
    try { location.href = `/?id=${(await call("/api/sessions", { idea, kind })).id}`; } catch (e) { setErr((e as Error).message); setBusy(false); }
  };
  return (
    <>
      <p className="brand">prd-interview</p>
      <h1>한두 줄 적으면, 질문에 답하며 Pre-PRD 한 장을 완성해요</h1>
      <p className="lead">{stagesOf({ kind }).map((st) => st.name).join(", ")} 순서로 쉬운 질문을 드려요. 모르는 질문은 넘기면 돼요.</p>
      <div className="card question">
        <fieldset className="kind">
          <legend>문서 종류</legend>
          {(Object.keys(KIND_COPY) as Kind[]).map((k) => (
            <label key={k}>
              <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} />
              <span><strong>{KIND_LABEL[k]}</strong><span className="muted">{KIND_COPY[k].hint}</span></span>
            </label>
          ))}
        </fieldset>
        <label htmlFor="idea" className="field-label">{KIND_COPY[kind].label}</label>
        <div className="composer">
          <textarea id="idea" rows={5} value={idea} onChange={(e) => setIdea(e.target.value)} placeholder={KIND_COPY[kind].placeholder} />
          <div className="composer-foot">
            {err ? <span role="alert" className="error">{err}</span> : <span className="muted">한두 줄이면 충분해요</span>}
            <button className="primary" disabled={busy || !idea.trim()} onClick={start}>질문 시작</button>
          </div>
        </div>
      </div>
      {list.length > 0 && (
        <section className="section">
          <h2>이어서 답하기</h2>
          <ul className="resume">
            {list.map((s) => (
              <li key={s.id}>
                <a href={`/?id=${s.id}`}>{s.idea}</a>
                <span className="meta muted"><span>{when(s.createdAt)}</span><span>답한 질문 {s.answered}개</span><span>{KIND_LABEL[s.kind ?? "new"]}</span><span>{s.status === "done" ? "완료" : `${stagesOf(s)[Math.min(s.stage, confirmOf(s))].name} 단계`}</span></span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function Interview({ id }: { id: string }) {
  const [s, setS] = useState<View | null>(null);
  const [err, setErr] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [pressed, setPressed] = useState(""); // which answer button is being sent
  const [writing, setWriting] = useState(false); // 직접 적을게요 opened, or 고칠 부분 말하기 in preview

  const refresh = useCallback(() => call(`/api/sessions/${id}`).then(setS).catch((e) => setErr(e.message)), [id]);
  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => {
    if ((s?.status !== "running" && s?.status !== "waiting") || busy) return; // waiting: scores keep updating in the background
    const t = setInterval(refresh, 500);
    return () => clearInterval(t);
  }, [s?.status, busy, refresh]);

  // Going back: an answer that was typed (not picked) returns to the input to be edited.
  const asked = s?.pending, previous = asked && s.undone?.[asked.question];
  const typed = previous && !asked.options.some((o) => o.label.trim() === previous) ? previous : undefined;
  useEffect(() => { setWriting(!!typed); if (typed) setText(typed); }, [asked?.question, typed]);

  const send = async (action: string, t?: string, from = "") => {
    setBusy(true); setPressed(from); setErr("");
    try { setS(await call(`/api/sessions/${id}`, { action, text: t, question: s?.pending?.question })); setText(""); setWriting(false); } catch (e) { setErr((e as Error).message); }
    setBusy(false); setPressed("");
  };

  if (!s) return <p className="muted">{err || "불러오는 중…"}</p>;
  const STAGES = stagesOf(s), C = confirmOf(s);
  const stage = Math.min(s.stage, C);
  const avg = stageAvg(s, stage);
  const scoring = (s.status === "running" || s.status === "waiting") && !settled(s, stage); // scores shown may not include the latest answers yet
  const rem = remaining(s);
  const finished = s.status === "preview" || s.status === "done";
  const backButton = s.qa.length > 0 && <button className="ghost" disabled={busy} onClick={() => (!text.trim() || text === typed || window.confirm("적던 내용이 지워져요. 이전 질문으로 갈까요?")) && send("back")}>이전</button>;

  return (
    <>
      {/* Always mounted: screen readers announce changes inside a live region, not one that appears with its text. */}
      <span role="status" className="sr-only">{pressed ? "답을 보내는 중…" : s.status === "running" ? "Claude가 다음 질문을 고르는 중…" : ""}</span>
      <header className="top">
        <a href="/" className="back">처음 화면으로</a>
        {!finished && <span className="num muted">{STAGES[stage].name} {stage + 1}/{STAGES.length}</span>}
      </header>
      <ol className="track" aria-label="진행 단계">
        {STAGES.map((st, i) => (
          <li key={st.name} className={i < s.stage ? "done" : i === s.stage ? "now" : ""} aria-current={i === s.stage ? "step" : undefined}>
            <span className="sr-only">{i + 1}. {st.name}{i < s.stage ? ", 끝남" : ""}</span>
          </li>
        ))}
      </ol>
      <Idea text={s.idea} />

      {s.stage <= C && (
        <details className="fuzz" style={{ "--pass": PASS } as React.CSSProperties}>
          {/* one line: room for a scoring-state note next to the average */}
          <summary>
            <span>{STAGES[stage].name} 단계 모호도</span>
            <span className="num">{avg === undefined ? (scoring ? "채점 중…" : "채점 전") : `${avg.toFixed(2)} / 통과 ${PASS}${scoring ? " (채점 중…)" : ""}`}</span>
            {rem.length > 0 && <span>남은 질문 {rem.length}개</span>}
          </summary>
          {STAGES[stage].items.map((t, i) => {
            const sc = s.scores[key(stage, i)];
            const v = sc?.score ?? 0;
            return (
              <div key={t} className="item">
                <div className="row spread">
                  <span>{t}</span><span className="num">{sc ? v.toFixed(1) : scoring ? "채점 중" : "채점 전"}</span>
                </div>
                <div className="bar"><i style={{ width: `${v * 100}%`, background: v >= PASS ? "var(--ok)" : "var(--warn)" }} /></div>
                {sc?.reason && <div className="muted">{sc.reason}</div>}
              </div>
            );
          })}
          {rem.length > 0 && (
            <div className="left">
              <h2>남은 질문 {rem.length}개</h2>
              <ul>{rem.map((r) => <li key={r} className="muted">{r}</li>)}</ul>
            </div>
          )}
        </details>
      )}

      {s.status === "running" && <p className="status"><span className="spinner" aria-hidden="true" />Claude가 답을 살펴보고 다음 질문을 고르는 중…</p>}

      {s.status === "waiting" && s.pending && (
        <section className="ask" aria-labelledby="q">
          <h1 id="q" className="q">{s.pending.question}</h1>
          <ul className="options">
            {s.pending.options.filter((o) => o.label.trim() !== UNKNOWN).map((o) => ( // 잘 모르겠어요 lives in the dock
              <li key={o.label}>
                <button className="option" disabled={busy} aria-busy={pressed === `option:${o.label}`} onClick={() => send("answer", o.label, `option:${o.label}`)}>
                  <span className="option-label">{o.label}{o.label.trim() === previous && <span className="picked">전에 고른 답</span>}</span>
                  <small>{o.description}</small>
                </button>
              </li>
            ))}
            <li>
              {writing ? (
                <div className="write">
                  <label htmlFor="free" className="sr-only">직접 적기</label>
                  <input id="free" type="text" autoFocus={!typed} value={text} onChange={(e) => setText(e.target.value)} placeholder="생각나는 대로 적어 주세요"
                    onKeyDown={(e) => e.key === "Enter" && !busy && text.trim() && !e.nativeEvent.isComposing && send("answer", text, "send")} />
                  <button className="primary" disabled={busy || !text.trim()} aria-busy={pressed === "send"} onClick={() => send("answer", text, "send")}>보내기</button>
                </div>
              ) : (
                <button className="option" disabled={busy} onClick={() => setWriting(true)}><span className="option-label">직접 적을게요</span></button>
              )}
            </li>
          </ul>
        </section>
      )}

      {finished && (
        <>
          {s.status === "done" ? (
            <div className="done-head">
              <h1 className="q">확정했어요</h1>
              <p className="muted">data/{s.id}/pre-prd.md 에 저장돼 있어요</p>
            </div>
          ) : <h1 className="q">이 문서로 확정할까요?</h1>}
          {rem.length > 0 && <p className="left-note"><a href="#left">{rem.length}문항이 남은 질문으로 갔어요</a></p>}
          <Document markdown={s.markdown} />
        </>
      )}

      {s.status === "error" && <div className="error" role="alert">진행이 멈췄어요: {s.error}</div>}
      {err && <div role="alert" className="error">{err}</div>}

      {((s.status === "waiting" && s.pending) || (s.status === "running" && backButton)) && (
        <div className="dock">
          <div className="dock-in">
            {s.status === "waiting" && s.pending && <button disabled={busy} aria-busy={pressed === "skip"} onClick={() => send("answer", UNKNOWN, "skip")} title="이 질문은 남은 질문으로 넘겨요">잘 모르겠어요{previous === UNKNOWN && <span className="picked">전에 고른 답</span>}</button>}
            {backButton}
          </div>
        </div>
      )}
      {s.status === "preview" && (
        <div className="dock">
          <div className="dock-in stack">
            {writing && (
              <div className="write">
                <label htmlFor="edit" className="sr-only">고칠 부분</label>
                <textarea id="edit" rows={2} autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="예: 경계에 '결제 기능은 안 함'을 넣어 주세요" />
                <button className="primary" disabled={busy || !text.trim()} onClick={() => send("revise", text)}>{busy ? "고치는 중…" : "수정 반영"}</button>
              </div>
            )}
            {!writing && <button className="primary wide" disabled={busy} onClick={() => send("confirm")}>이 내용으로 확정</button>}
            <div className="row">
              <button disabled={busy} aria-expanded={writing} onClick={() => setWriting(!writing)}>{writing ? "고치기 닫기" : "고칠 부분 말하기"}</button>
              {backButton}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** The idea as typed can run long: three lines, the rest one tap away. */
function Idea({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  useEffect(() => { const p = ref.current; if (p) setLong(p.scrollHeight > p.clientHeight + 1); }, [text]);
  return (
    <div className="idea">
      <p ref={ref} id="idea-text" className={open ? "" : "clamp"}>{text}</p>
      {(long || open) && <button className="link" aria-expanded={open} aria-controls="idea-text" onClick={() => setOpen(!open)}>{open ? "접기" : "전체 보기"}</button>}
    </div>
  );
}

// The document sits under the page's h1; wide tables scroll inside their own box.
const DOC_PARTS: Components = {
  a: ({ node: _, ...p }) => <a {...p} target="_blank" rel="noreferrer" />, // keep unsent edits on this page
  h1: "h2", h2: ({ node: _, ...p }) => <h3 {...p} id={String(p.children).endsWith("남은 질문") ? "left" : undefined} />, h3: "h4", h4: "h5", h5: "h6",
  table: ({ node: _, ...p }) => <div className="table" tabIndex={0} role="group" aria-label="표"><table {...p} /></div>,
};

function Document({ markdown }: { markdown: string }) {
  const [note, setNote] = useState("");
  const copy = async () => {
    setNote("");
    try { await navigator.clipboard.writeText(markdown); setNote("복사했어요"); } catch { setNote("복사하지 못했어요. 다시 눌러 주세요"); }
  };
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(""), 3000);
    return () => clearTimeout(t);
  }, [note]);
  return (
    <article className="sheet">
      <div className="row">
        <button className="copy" onClick={copy}>Markdown 복사</button>
        <span role="status" className="muted">{note}</span>
      </div>
      {/* singleTilde off: "3~5명이 10~20분" is a range, not strikethrough */}
      <div className="md"><Markdown remarkPlugins={[[remarkGfm, { singleTilde: false }]]} components={DOC_PARTS}>{markdown}</Markdown></div>
    </article>
  );
}
