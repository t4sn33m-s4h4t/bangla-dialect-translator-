"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ATTESTED_WORD_PAIRS,
  DIALECTS,
  PHRASEBOOK,
  PHRASEBOOK_DOMAINS,
  VERIFIED_EXAMPLES,
  detectScript,
  dialectByCode,
  translateText,
  type DialectCode,
  type TranslationResult,
} from "@/lib/dialects";
import { store, uid, type Correction, type HistoryItem, type SavedPhrase } from "@/lib/store";

type Tab = "translate" | "phrasebook" | "dialects" | "research";

const container: React.CSSProperties = { maxWidth: 960, margin: "0 auto", padding: "20px 16px 64px" };
const card: React.CSSProperties = { background: "#fff", border: "1px solid #e5dcc8", borderRadius: 14, padding: 18, marginTop: 14 };
const btn: React.CSSProperties = { background: "#0f766e", color: "#fff", border: "none", borderRadius: 10, padding: "10px 16px", fontSize: 15, fontWeight: 600 };
const btnGhost: React.CSSProperties = { background: "#fff", color: "#0f766e", border: "1px solid #0f766e", borderRadius: 10, padding: "8px 12px", fontSize: 14, fontWeight: 600 };
const inputStyle: React.CSSProperties = { width: "100%", fontSize: 17, lineHeight: 1.6, padding: 12, borderRadius: 10, border: "1px solid #d1d5db", fontFamily: "inherit" };
const selectStyle: React.CSSProperties = { width: "100%", fontSize: 15, padding: 10, borderRadius: 10, border: "1px solid #d1d5db", background: "#fff" };

function ConfidenceBadge({ level }: { level: TranslationResult["confidence"] }) {
  const map = {
    high: { bg: "#dcfce7", fg: "#166534", label: "High confidence" },
    medium: { bg: "#fef9c3", fg: "#854d0e", label: "Medium confidence" },
    low: { bg: "#fee2e2", fg: "#991b1b", label: "Low confidence — beta" },
  } as const;
  const m = map[level];
  return <span style={{ background: m.bg, color: m.fg, borderRadius: 999, padding: "4px 10px", fontSize: 13, fontWeight: 700 }}>{m.label}</span>;
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("translate");
  const [from, setFrom] = useState<DialectCode>("standard");
  const [to, setTo] = useState<DialectCode>("sylhet");
  const [text, setText] = useState("আমি এখন বাড়ি যাচ্ছি, তুমি আমার সাথে যাবে?");
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [phrases, setPhrases] = useState<SavedPhrase[]>([]);
  const [corrections, setCorrections] = useState<Correction[]>([]);
  const [domain, setDomain] = useState<string>("All");
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [suggested, setSuggested] = useState("");
  const [phraseFrom, setPhraseFrom] = useState<DialectCode>("standard");
  const [phraseTo, setPhraseTo] = useState<DialectCode>("sylhet");
  const [phraseInput, setPhraseInput] = useState("");
  const [phraseOutput, setPhraseOutput] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setHistory(store.history.list());
    setPhrases(store.phrases.list());
    setCorrections(store.corrections.list());
  }, []);

  const script = useMemo(() => detectScript(text), [text]);
  const scriptLabel = script === "bengali" ? "Bengali script — recommended" : script === "roman" ? "Roman (Banglish) — hardest mode, see Research" : script === "mixed" ? "Mixed script" : "No text yet";

  function doTranslate() {
    if (!text.trim()) { setNotice("Type something first."); return; }
    const r = translateText(text, from, to);
    setResult(r);
    setSuggestOpen(false);
    setSuggested("");
    setNotice("");
    const item: HistoryItem = { id: uid(), input: text, output: r.output, from, to, bridge: r.bridge, confidence: r.confidence, favourite: false, createdAt: new Date().toISOString() };
    setHistory(store.history.add(item));
  }

  function swap() {
    setFrom(to);
    setTo(from);
    if (result) setResult(translateText(text, to, from));
  }

  function savePhrase() {
    if (!phraseInput.trim() || !phraseOutput.trim()) { setNotice("Fill in both sides of the pair before saving."); return; }
    const item: SavedPhrase = { id: uid(), from: phraseFrom, to: phraseTo, input: phraseInput.trim(), output: phraseOutput.trim(), verified: false, createdAt: new Date().toISOString() };
    setPhrases(store.phrases.add(item));
    setPhraseInput(""); setPhraseOutput(""); setNotice("Saved. It will be used as an exact match before the rule engine.");
  }

  function submitCorrection() {
    if (!result || !suggested.trim()) return;
    const item: Correction = { id: uid(), input: text, from, to, currentOutput: result.output, suggested: suggested.trim(), status: "pending", createdAt: new Date().toISOString() };
    setCorrections(store.corrections.add(item));
    setSuggestOpen(false); setSuggested(""); setNotice("Thank you — your correction is in the review queue.");
  }

  const visiblePhrases = domain === "All" ? PHRASEBOOK : PHRASEBOOK.filter((p) => p.domain === domain);

  return (
    <main style={container}>
      <header>
        <p style={{ margin: 0, fontSize: 13, letterSpacing: 2, textTransform: "uppercase", color: "#0f766e", fontWeight: 700 }}>বাংলা উপভাষা অনুবাদক</p>
        <h1 style={{ fontSize: 32, margin: "6px 0 4px" }}>Bangla Dialect Translator</h1>
        <p style={{ margin: 0, color: "#4b5563", lineHeight: 1.6 }}>
          Translate between Bangladeshi dialects and Standard Bangla — Noakhali, Barishal, Chittagong, Sylhet, Mymensingh, Rangpur and Dhakaiya.
          <strong> Beta:</strong> this standalone build uses a transparent rule / phrase engine, not a neural model. Sylheti and Chittagonian will sometimes be wrong — please correct them.
        </p>
        <div style={{ marginTop: 10, background: "#fef3c7", border: "1px solid #fcd34d", borderRadius: 10, padding: "10px 12px", fontSize: 14 }}>
          ⚠️ Beta — rule engine, not BanglaT5 yet. The P3 replacement (a fine-tuned BanglaT5 model server) is described in the Research tab and README.
        </div>
      </header>

      <nav style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
        {(["translate", "phrasebook", "dialects", "research"] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)} style={tab === t ? btn : btnGhost}>
            {t === "translate" ? "Translate" : t === "phrasebook" ? "Phrasebook" : t === "dialects" ? "Dialects" : "Research"}
          </button>
        ))}
      </nav>

      {notice && <p style={{ background: "#ecfdf5", border: "1px solid #6ee7b7", borderRadius: 10, padding: "10px 12px" }}>{notice}</p>}

      {tab === "translate" && (
        <section>
          <div style={card}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 10, alignItems: "end" }}>
              <label>From
                <select style={selectStyle} value={from} onChange={(e) => setFrom(e.target.value as DialectCode)}>
                  {DIALECTS.map((d) => <option key={d.code} value={d.code}>{d.name} — {d.nativeName}</option>)}
                </select>
              </label>
              <button onClick={swap} style={btnGhost} aria-label="Swap dialects">⇄ Swap</button>
              <label>To
                <select style={selectStyle} value={to} onChange={(e) => setTo(e.target.value as DialectCode)}>
                  {DIALECTS.map((d) => <option key={d.code} value={d.code}>{d.name} — {d.nativeName}</option>)}
                </select>
              </label>
            </div>
            <p style={{ margin: "10px 0 0", fontSize: 14, color: "#4b5563" }}>{dialectByCode(from).greeting} <span style={{ color: "#9ca3af" }}>→ {dialectByCode(to).name}</span></p>
            <label style={{ display: "block", marginTop: 14 }}>Your text
              <textarea style={{ ...inputStyle, minHeight: 110 }} value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} placeholder="Type in Bengali script, or in Roman (Banglish)…" />
            </label>
            <p style={{ margin: "6px 0 0", fontSize: 13, color: "#6b7280" }}>{text.length}/1000 · Script: {scriptLabel}</p>
            <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
              <button onClick={doTranslate} style={btn}>Translate</button>
              <button onClick={() => { setText(""); setResult(null); }} style={btnGhost}>Clear</button>
              <button onClick={() => { setFrom("standard"); setTo("sylhet"); setText(VERIFIED_EXAMPLES[0].input); }} style={btnGhost}>Try the verified example</button>
            </div>
          </div>

          {result && (
            <div style={card}>
              <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                <ConfidenceBadge level={result.confidence} />
                <span style={{ fontSize: 13, color: "#6b7280" }}>Engine: {result.engine === "phrasebook" ? "Phrasebook (exact match)" : "Rule engine (word map via Standard pivot)"}</span>
              </div>
              <p style={{ fontSize: 20, lineHeight: 1.7, margin: "12px 0" }}>{result.output || "—"}</p>
              <p style={{ fontSize: 14, color: "#4b5563", margin: "0 0 8px" }}>{result.confidenceNote}</p>
              {result.bridge && (
                <div style={{ background: "#f3f4f6", borderRadius: 10, padding: "10px 12px", fontSize: 14 }}>
                  <strong>Standard Bangla bridge check:</strong> {result.bridge}
                  <br /><span style={{ color: "#6b7280" }}>Dialect → dialect goes through Standard in this build, so nuance can be lost. Direct translation needs multi-way parallel data (P2).</span>
                </div>
              )}
              {result.changed.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <strong style={{ fontSize: 14 }}>Word-level changes</strong>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                    {result.changed.slice(0, 30).map((c, i) => (
                      <span key={i} style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", borderRadius: 999, padding: "3px 9px", fontSize: 13 }}>{c.from} → {c.to}</span>
                    ))}
                  </div>
                  <p style={{ fontSize: 13, color: "#6b7280" }}>{result.unchangedCount} of {result.totalWords} words were left unchanged.</p>
                </div>
              )}
              <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
                <button onClick={() => navigator.clipboard?.writeText(result.output)} style={btnGhost}>Copy result</button>
                <button onClick={() => setSuggestOpen(!suggestOpen)} style={btnGhost}>Suggest a better translation</button>
              </div>
              {suggestOpen && (
                <div style={{ marginTop: 12 }}>
                  <textarea style={{ ...inputStyle, minHeight: 70 }} value={suggested} onChange={(e) => setSuggested(e.target.value)} placeholder="Write the better translation here…" />
                  <button onClick={submitCorrection} style={{ ...btn, marginTop: 8 }}>Send correction for review</button>
                </div>
              )}
            </div>
          )}

          <div style={card}>
            <h2 style={{ marginTop: 0 }}>History</h2>
            {history.length === 0 ? <p style={{ color: "#6b7280" }}>No translations yet — they are saved in this browser only.</p> : (
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {history.slice(0, 10).map((h) => (
                  <li key={h.id} style={{ borderTop: "1px solid #f3f4f6", padding: "10px 0" }}>
                    <div style={{ fontSize: 13, color: "#6b7280" }}>{dialectByCode(h.from as DialectCode).name} → {dialectByCode(h.to as DialectCode).name} · {h.confidence}</div>
                    <div>{h.input}</div>
                    <div><strong>{h.output}</strong></div>
                    <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                      <button style={btnGhost} onClick={() => setHistory(store.history.toggleFavourite(h.id))}>{h.favourite ? "★ Favourited" : "☆ Favourite"}</button>
                      <button style={btnGhost} onClick={() => setHistory(store.history.remove(h.id))}>Delete</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {tab === "phrasebook" && (
        <section>
          <div style={card}>
            <h2 style={{ marginTop: 0 }}>Phrasebook — prompt sentences</h2>
            <p style={{ color: "#4b5563", lineHeight: 1.6 }}>Standard Bangla prompt sentences across 10 everyday domains. Tap one to translate it with the rule engine, or save your own verified pair below. Only the word pairs in the attested list are treated as verified; prompt renderings are beta.</p>
            <label>Domain
              <select style={selectStyle} value={domain} onChange={(e) => setDomain(e.target.value)}>
                <option>All</option>
                {PHRASEBOOK_DOMAINS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </label>
            <ul style={{ listStyle: "none", padding: 0 }}>
              {visiblePhrases.map((p) => (
                <li key={p.id} style={{ borderTop: "1px solid #f3f4f6", padding: "10px 0", display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
                  <span><span style={{ fontSize: 12, color: "#0f766e", fontWeight: 700 }}>{p.domain}</span><br />{p.standard}</span>
                  <button style={btnGhost} onClick={() => { setText(p.standard); setFrom("standard"); setTab("translate"); }}>Translate →</button>
                </li>
              ))}
            </ul>
          </div>

          <div style={card}>
            <h3 style={{ marginTop: 0 }}>Attested word pairs (from the research)</h3>
            <ul>
              {ATTESTED_WORD_PAIRS.map((p, i) => (
                <li key={i}>{p.standard} → <strong>{p.dialect}</strong> ({p.dialectName}) — <span style={{ color: "#6b7280" }}>{p.source}</span></li>
              ))}
            </ul>
          </div>

          <div style={card}>
            <h3 style={{ marginTop: 0 }}>Save your own verified pair</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <label>From <select style={selectStyle} value={phraseFrom} onChange={(e) => setPhraseFrom(e.target.value as DialectCode)}>{DIALECTS.map((d) => <option key={d.code} value={d.code}>{d.name}</option>)}</select></label>
              <label>To <select style={selectStyle} value={phraseTo} onChange={(e) => setPhraseTo(e.target.value as DialectCode)}>{DIALECTS.map((d) => <option key={d.code} value={d.code}>{d.name}</option>)}</select></label>
            </div>
            <input style={{ ...inputStyle, marginTop: 10 }} value={phraseInput} onChange={(e) => setPhraseInput(e.target.value)} placeholder="Original sentence" />
            <input style={{ ...inputStyle, marginTop: 10 }} value={phraseOutput} onChange={(e) => setPhraseOutput(e.target.value)} placeholder="Verified translation" />
            <button onClick={savePhrase} style={{ ...btn, marginTop: 10 }}>Save pair</button>
            <ul style={{ listStyle: "none", padding: 0, marginTop: 12 }}>
              {phrases.map((p) => (
                <li key={p.id} style={{ borderTop: "1px solid #f3f4f6", padding: "8px 0" }}>{p.input} → <strong>{p.output}</strong> <span style={{ color: "#6b7280" }}>({p.from} → {p.to})</span> <button style={btnGhost} onClick={() => setPhrases(store.phrases.remove(p.id))}>Delete</button></li>
              ))}
            </ul>
          </div>

          <div style={card}>
            <h3 style={{ marginTop: 0 }}>Correction review queue</h3>
            {corrections.length === 0 ? <p style={{ color: "#6b7280" }}>No corrections yet. Use “Suggest a better translation” on any result.</p> : (
              <ul style={{ listStyle: "none", padding: 0 }}>
                {corrections.map((c) => (
                  <li key={c.id} style={{ borderTop: "1px solid #f3f4f6", padding: "10px 0" }}>
                    <div>{c.input} → <strong>{c.suggested}</strong> <span style={{ color: "#6b7280" }}>(was: {c.currentOutput})</span></div>
                    <div style={{ fontSize: 13, color: "#6b7280" }}>Status: {c.status}</div>
                    <button style={btnGhost} onClick={() => setCorrections(store.corrections.setStatus(c.id, c.status === "pending" ? "reviewed" : "pending"))}>{c.status === "pending" ? "Mark reviewed" : "Mark pending"}</button>
                    {" "}
                    <button style={btnGhost} onClick={() => setCorrections(store.corrections.remove(c.id))}>Delete</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {tab === "dialects" && (
        <section>
          {DIALECTS.map((d) => (
            <div key={d.code} style={card}>
              <h3 style={{ margin: "0 0 4px" }}>{d.name} — {d.nativeName}</h3>
              <p style={{ margin: "0 0 8px", color: "#4b5563" }}>{d.region} · {d.speakers} speakers</p>
              <p style={{ margin: "0 0 8px" }}><strong>Greeting:</strong> {d.greeting}</p>
              <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
                <li>Linguistic distance from Standard: <strong>{d.distanceFromStandard}</strong></li>
                <li>Saptak parallel pairs: <strong>{d.saptakPairs}</strong></li>
                <li>Dialect → Standard BLEU (BanglaT5, Dwadash): <strong>{d.dialectToStandardBleu}</strong></li>
                <li>{d.qualityNote}</li>
              </ul>
            </div>
          ))}
          <div style={card}>
            <h3 style={{ marginTop: 0 }}>Hard problems, in one place</h3>
            <ol style={{ lineHeight: 1.8 }}>
              <li><strong>No standard spelling</strong> — Chittagonian has no written form; the same word is spelled many ways.</li>
              <li><strong>Sylheti and Chittagonian are near-languages</strong> — ~70% lexical similarity for Sylheti, not mutually intelligible.</li>
              <li><strong>Roman (Banglish) is the hardest input</strong> — transliteration can collapse vowel length, aspiration and nasal distinctions.</li>
              <li><strong>Dialect boundaries are continua</strong> — neighbouring dialects blend into each other; 34% of harvested candidates were rejected in one study.</li>
              <li><strong>Data is small, imbalanced and leaky</strong> — Saptak is the largest merged corpus (51,541 pairs), but Rangpur has only 655.</li>
              <li><strong>Dialect → Standard is easier than the reverse</strong> — Standard → dialect is ~10–12 BLEU worse.</li>
            </ol>
          </div>
        </section>
      )}

      {tab === "research" && (
        <section>
          <div style={card}>
            <h2 style={{ marginTop: 0 }}>Feasibility verdict</h2>
            <p style={{ lineHeight: 1.7 }}>Feasible — a usable v1 can be built now from existing public data, but only as dialect ↔ Standard Bangla, not as a polished general translator. Chittagonian and Sylheti remain the weakest pairs.</p>
            <p style={{ lineHeight: 1.7 }}>Expected quality (Dwadash, BanglaT5): dialect → Standard BLEU ~40–55 for close dialects, ~43–46 for Chittagonian/Sylheti; Standard → dialect ~12 BLEU worse. Headline BLEUs of 71–87 in some papers are <strong>not comparable</strong> — different test sets, sentence lengths and leakage.</p>
          </div>
          <div style={card}>
            <h3 style={{ marginTop: 0 }}>Datasets (corpora)</h3>
            <ul style={{ lineHeight: 1.8 }}>
              <li><strong>Saptak / Dwadash</strong> — 51,541 pairs, 14,562 aligned rows, 12 dialects. Mendeley v9cf66fk2t/2. Licence not stated — verify before commercial use.</li>
              <li><strong>Vashantor</strong> — 32,500 pairs (2,500 × 5 dialects), Bangla + Banglish + English.</li>
              <li><strong>Kothon</strong> — 8,000 Chittagonian + 9,300 Sylheti.</li>
              <li><strong>ONUBAD</strong> — 980 sentences per dialect. Licence conflict: CC BY 4.0 vs CC BY-NC — verify before commercial use.</li>
              <li><strong>ChatgaiyyaAlap</strong> — 4,012 Chittagonian sentences + 1,500-word dictionary.</li>
              <li><strong>5-DIALECTS-BN</strong> — 6,000 entries, EMNLP 2026. No public download link was confirmed.</li>
              <li><strong>BanglaDial</strong> — 60,729 monolingual sentences (not parallel). <strong>BanglaTLit</strong> — 42.7k Roman↔Bengali pairs for the Roman front-end.</li>
            </ul>
          </div>
          <div style={card}>
            <h3 style={{ marginTop: 0 }}>Models, ranked</h3>
            <ol style={{ lineHeight: 1.8 }}>
              <li><strong>Fine-tuned BanglaT5 (247M) + DoRA</strong> — 29.26 BLEU / 57.26 chrF++ on Dwadash. Best overall.</li>
              <li><strong>BanglaDINT-T5</strong> — best off-the-shelf checkpoint (normalize BLEU 59.52 avg).</li>
              <li><strong>LoRA on 160 pairs/dialect</strong> — beat frontier prompting on short utterances.</li>
              <li><strong>Rule / transducer</strong> — beat neural for Standard → Chittagonian (57.94 vs 48.64 chrF). This build uses this layer only.</li>
              <li><strong>NLLB-200 / mBART-50</strong> — usable baselines, not the winner. NLLB has only ben_Beng, CC BY-NC.</li>
            </ol>
          </div>
          <div style={card}>
            <h3 style={{ marginTop: 0 }}>Roadmap (P0–P3)</h3>
            <ul style={{ lineHeight: 1.8 }}>
              <li><strong>P0 (week 1–2):</strong> prototype, dialect → Standard, Bengali script, 4 dialects, frozen test set first.</li>
              <li><strong>P1:</strong> bidirectional + phrasebook + 500–1,000 new pairs per dialect.</li>
              <li><strong>P2:</strong> Roman input + direct dialect → dialect A/B test vs pivot.</li>
              <li><strong>P3:</strong> feedback loop → 2,000–3,000 pairs per dialect; <strong>replace this rule engine with a BanglaT5 model server</strong> (INT8 CTranslate2, under 1.5 GB RAM, CPU).</li>
            </ul>
            <p style={{ lineHeight: 1.7 }}>Data needed: prototype 0 new pairs (reuse Saptak); usable v1 500–1,000 targeted new pairs per dialect; good v2 2,000–3,000 per dialect. Evaluation: chrF++ primary (copy baseline 39.66), BLEU + COMET + TER, plus human adequacy/fluency ratings.</p>
          </div>
          <div style={card}>
            <h3 style={{ marginTop: 0 }}>Open questions</h3>
            <ul style={{ lineHeight: 1.8 }}>
              <li>5-DIALECTS-BN download link not confirmed; Saptak / ONUBAD licences not cleared for commercial use.</li>
              <li>Google Translate supports Bengali only — Sylheti and Chittagonian are not supported. No maintained commercial dialect translator exists.</li>
              <li>Annotator rates for new data collection were not found.</li>
              <li>Sources: arXiv:2609.09964, arXiv:2608.12018, arXiv:2311.11142, Mendeley v9cf66fk2t/2, huggingface.co/tamimaungan/BanglaDINT-T5, huggingface.co/csebuetnlp/banglat5.</li>
            </ul>
          </div>
        </section>
      )}

      <footer style={{ marginTop: 24, fontSize: 13, color: "#6b7280", lineHeight: 1.6 }}>
        Beta rule/phrase engine. History, phrases and corrections are stored only in this browser (localStorage). A model server (BanglaT5) is the P3 replacement — see README. Dialect wording is best-effort and correctable.
      </footer>
    </main>
  );
}
