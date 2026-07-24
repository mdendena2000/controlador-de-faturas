import { useState, useEffect, useMemo } from "react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
} from "recharts";

/* ============================================================
   1. ÍCONES — inline SVG, traço 1.75 (leve)
   ============================================================ */
const S = (p) => ({
  width: p.size || 16, height: p.size || 16, viewBox: "0 0 24 24", fill: "none",
  stroke: p.color || "currentColor", strokeWidth: 1.75, strokeLinecap: "round",
  strokeLinejoin: "round", style: { flexShrink: 0, ...(p.style || {}) },
});
const Icons = {
  search: (p) => <svg {...S(p)}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>,
  sun: (p) => <svg {...S(p)}><circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" /></svg>,
  moon: (p) => <svg {...S(p)}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>,
  x: (p) => <svg {...S(p)}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  edit: (p) => <svg {...S(p)}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>,
  trash: (p) => <svg {...S(p)}><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>,
  check: (p) => <svg {...S(p)}><polyline points="20 6 9 17 4 12" /></svg>,
  alert: (p) => <svg {...S(p)}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
  plus: (p) => <svg {...S(p)}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
  chevL: (p) => <svg {...S(p)}><polyline points="15 18 9 12 15 6" /></svg>,
  chevR: (p) => <svg {...S(p)}><polyline points="9 18 15 12 9 6" /></svg>,
  repeat: (p) => <svg {...S(p)}><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></svg>,
  layers: (p) => <svg {...S(p)}><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>,
  download: (p) => <svg {...S(p)}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>,
  printer: (p) => <svg {...S(p)}><polyline points="6 9 6 2 18 2 18 9" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></svg>,
  upload: (p) => <svg {...S(p)}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>,
  trendUp: (p) => <svg {...S(p)}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>,
  trendDown: (p) => <svg {...S(p)}><polyline points="23 18 13.5 8.5 8.5 13.5 1 6" /><polyline points="17 18 23 18 23 12" /></svg>,
};
const Ic = ({ name, size = 16, color = "currentColor", style = {} }) => {
  const C = Icons[name]; return C ? <C size={size} color={color} style={style} /> : null;
};

/* ============================================================
   2. CONSTANTES
   ============================================================ */
const SKEY = "controlador-faturas:v1";
const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const MES_ABR = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const TIPOS_PADRAO = ["Salário", "Mercado", "Dentista", "Médico", "Farmácia", "Aluguel", "Energia", "Água", "Internet", "Telefone", "Transporte", "Combustível", "Educação", "Lazer", "Vestuário", "Impostos", "Investimento", "Outros"];
const HOJE = new Date();

/* ============================================================
   3. TEMAS — monocromático; cor só para dinheiro
   ============================================================ */
const themes = {
  light: {
    bg: "#F6F7F8", surface: "#FFFFFF", line: "#E5E7E9", lineSoft: "#EFF0F2",
    ink: "#101214", sub: "#5B6066", faint: "#9BA0A6",
    good: "#0B9B6D", bad: "#DC3D43", warn: "#A87B0A",
    goodSoft: "rgba(11,155,109,0.08)", badSoft: "rgba(220,61,67,0.07)",
    inkBtnBg: "#101214", inkBtnFg: "#FFFFFF",
    hover: "#FAFBFB", tt: "#101214", ttFg: "#F4F5F6",
    focus: "rgba(16,18,20,0.12)",
  },
  dark: {
    bg: "#0C0D0F", surface: "#131417", line: "#26282C", lineSoft: "#1B1D20",
    ink: "#F2F3F3", sub: "#A2A7AC", faint: "#62676D",
    good: "#3DD68C", bad: "#FF6B70", warn: "#E2B93B",
    goodSoft: "rgba(61,214,140,0.10)", badSoft: "rgba(255,107,112,0.10)",
    inkBtnBg: "#F2F3F3", inkBtnFg: "#0C0D0F",
    hover: "#17181B", tt: "#F2F3F3", ttFg: "#131417",
    focus: "rgba(242,243,243,0.16)",
  },
};

/* ============================================================
   4. HELPERS
   ============================================================ */
const MONO = "'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace";
const fmtBRL = (v) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v || 0);
const fmtNum = (v) => new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v || 0);
const fmtData = (iso) => { if (!iso) return "—"; const [, m, d] = iso.split("-"); return `${d}/${m}`; };

function parseValor(str) {
  if (typeof str === "number") return str;
  let s = String(str || "").replace(/R\$\s?/g, "").trim();
  if (!s) return NaN;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  const n = parseFloat(s);
  return isNaN(n) ? NaN : Math.round(n * 100) / 100;
}

/* máscaras de digitação */
const maskDate = (raw) => {
  const d = String(raw).replace(/\D/g, "").slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
};
const maskBRL = (raw) => {
  const d = String(raw).replace(/\D/g, "").slice(0, 11); // até 999.999.999,99
  if (!d) return "";
  return fmtNum(parseInt(d, 10) / 100);
};
const isoToBR = (iso) => { if (!iso) return ""; const [y, m, d] = iso.split("-"); return `${d}/${m}/${y}`; };
const brToISO = (br) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(br || "");
  if (!m) return null;
  const dd = +m[1], mm = +m[2], yy = +m[3];
  if (mm < 1 || mm > 12 || dd < 1 || yy < 1900 || yy > 2200) return null;
  if (dd > new Date(yy, mm, 0).getDate()) return null; // 31/04, 30/02 etc.
  return `${m[3]}-${m[2]}-${m[1]}`;
};

/* desloca uma data ISO em N meses, ajustando o dia para meses mais curtos (31/jan → 28/fev) */
function addMonthsISO(iso, add) {
  const [y, m, d] = iso.split("-").map(Number);
  const ny = y + Math.floor((m - 1 + add) / 12);
  const nm = ((m - 1 + add) % 12) + 1;
  const nd = Math.min(d, new Date(ny, nm, 0).getDate());
  return `${ny}-${String(nm).padStart(2, "0")}-${String(nd).padStart(2, "0")}`;
}
/* desloca uma competência (mês/ano) em N meses */
function addComp(y, m, add) {
  const t = y * 12 + (m - 1) + add;
  return { y: Math.floor(t / 12), m: (t % 12) + 1 };
}
/* chave de ordenação de um item dentro de um grupo */
const keyOf = (i) => (i.compYear * 12 + i.compMonth) * 1000 + (i.parc ? i.parc.n : 0);

function FadeIn({ delay = 0, children, style = {} }) {
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(4px)", transition: "opacity .35s ease, transform .35s ease", ...style }}>
      {children}
    </div>
  );
}

/* ---------- storage: localStorage (persistência no navegador) ----------
   Obs.: no preview de artifact do Claude.ai o localStorage é bloqueado pelo sandbox;
   o probe abaixo detecta isso e o app roda em memória, sem quebrar.
   Em produção (GitHub/hospedagem própria) a persistência funciona normalmente. */
const localStore = () => {
  try { const t = "__probe__"; window.localStorage.setItem(t, "1"); window.localStorage.removeItem(t); return window.localStorage; }
  catch (e) { return null; }
};

async function loadData() {
  const ls = localStore();
  if (!ls) return { ok: false, data: null };
  try { const raw = ls.getItem(SKEY); return { ok: true, data: raw ? JSON.parse(raw) : null }; }
  catch (e) { return { ok: true, data: null }; }
}
async function saveData(payload) {
  const ls = localStore();
  if (!ls) return false;
  try { ls.setItem(SKEY, JSON.stringify(payload)); return true; } catch (e) { return false; }
}
async function wipeData() {
  const ls = localStore();
  if (!ls) return true;
  try { ls.removeItem(SKEY); return true; } catch (e) { return false; }
}

/* ============================================================
   5. COMPONENTE PRINCIPAL
   ============================================================ */
export default function ControladorDeFaturas() {
  const [dark, setDark] = useState(false);
  const T = dark ? themes.dark : themes.light;

  const [view, setView] = useState("lanc"); // lanc | anual | config
  const [loading, setLoading] = useState(true);
  const [storageOk, setStorageOk] = useState(true);
  const [saveState, setSaveState] = useState("idle");

  const [items, setItems] = useState([]);
  const [customTypes, setCustomTypes] = useState([]);

  const [year, setYear] = useState(HOJE.getFullYear());
  const [month, setMonth] = useState(HOJE.getMonth() + 1); // 0 = ano inteiro
  const [search, setSearch] = useState("");
  const [kindFilter, setKindFilter] = useState("all");
  const [respFilter, setRespFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const emptyForm = () => ({
    kind: "custo",
    date: `${String(HOJE.getDate()).padStart(2, "0")}/${String(HOJE.getMonth() + 1).padStart(2, "0")}/${HOJE.getFullYear()}`,
    compMonth: HOJE.getMonth() + 1, compYear: HOJE.getFullYear(),
    desc: "", valor: "", resp: "", tipo: "", novoTipo: "",
    repeatMode: "unico", parcelas: 2, valorModo: "parcela", recMeses: 12,
  });
  const [form, setForm] = useState(emptyForm());
  const [compTouched, setCompTouched] = useState(false);
  const [formErr, setFormErr] = useState("");

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [delTarget, setDelTarget] = useState(null);
  const [editScope, setEditScope] = useState("only");
  const [wipeStep, setWipeStep] = useState(0);
  const [newTypeCfg, setNewTypeCfg] = useState("");
  const [printTs, setPrintTs] = useState(null);
  const [importPreview, setImportPreview] = useState(null);
  const [importErr, setImportErr] = useState("");
  const editItem = editingId ? items.find((i) => i.id === editingId) : null;

  /* ---------- carga inicial ---------- */
  useEffect(() => {
    (async () => {
      const r = await loadData();
      if (!r.ok) setStorageOk(false);
      if (r.data) {
        setItems(Array.isArray(r.data.items) ? r.data.items : []);
        setCustomTypes(Array.isArray(r.data.customTypes) ? r.data.customTypes : []);
      }
      setLoading(false);
    })();
  }, []);

  /* ---------- persistência ---------- */
  const persist = async (nextItems, nextTypes) => {
    if (!storageOk) return;
    setSaveState("saving");
    const ok = await saveData({ v: 2, items: nextItems, customTypes: nextTypes, updatedAt: new Date().toISOString() });
    setSaveState(ok ? "saved" : "error");
  };

  /* ---------- derivados ---------- */
  const anos = useMemo(() => {
    const set = new Set(items.map((i) => i.compYear));
    set.add(HOJE.getFullYear()); set.add(HOJE.getFullYear() - 1); set.add(HOJE.getFullYear() + 1);
    return [...set].sort((a, b) => a - b);
  }, [items]);

  const tipos = useMemo(() => [...TIPOS_PADRAO, ...customTypes.filter((t) => !TIPOS_PADRAO.includes(t))], [customTypes]);
  const yearItems = useMemo(() => items.filter((i) => i.compYear === year), [items, year]);
  const monthItems = useMemo(() => (month === 0 ? yearItems : yearItems.filter((i) => i.compMonth === month)), [yearItems, month]);
  const responsaveis = useMemo(() => [...new Set(yearItems.map((i) => i.resp).filter(Boolean))].sort(), [yearItems]);
  const respTodos = useMemo(() => [...new Set(items.map((i) => i.resp).filter(Boolean))].sort(), [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return monthItems
      .filter((i) => (kindFilter === "all" || i.kind === kindFilter))
      .filter((i) => (respFilter === "all" || i.resp === respFilter))
      .filter((i) => !q || [i.desc, i.resp, i.tipo].some((f) => (f || "").toLowerCase().includes(q)))
      .sort((a, b) => (a.date === b.date ? (a.createdAt || "").localeCompare(b.createdAt || "") : a.date.localeCompare(b.date)));
  }, [monthItems, search, kindFilter, respFilter]);

  const soma = (arr, kind) => arr.filter((i) => i.kind === kind).reduce((s, i) => s + (i.value || 0), 0);
  const kpi = useMemo(() => {
    const recM = soma(monthItems, "receita"), cusM = soma(monthItems, "custo");
    const recA = soma(yearItems, "receita"), cusA = soma(yearItems, "custo");
    return { recM, cusM, salM: recM - cusM, recA, cusA, salA: recA - cusA };
  }, [monthItems, yearItems]);

  const chartData = useMemo(() => MES_ABR.map((m, idx) => {
    const its = yearItems.filter((i) => i.compMonth === idx + 1);
    const rec = soma(its, "receita"), cus = soma(its, "custo");
    return { mes: m, Receitas: rec, Custos: cus, saldo: rec - cus, qtd: its.length };
  }), [yearItems]);

  const custosPorTipo = useMemo(() => {
    const map = {};
    yearItems.filter((i) => i.kind === "custo").forEach((i) => { map[i.tipo || "Outros"] = (map[i.tipo || "Outros"] || 0) + i.value; });
    return Object.entries(map).map(([tipo, total]) => ({ tipo, total })).sort((a, b) => b.total - a.total).slice(0, 8);
  }, [yearItems]);

  /* ---------- ações ---------- */
  const openNew = () => {
    const f = emptyForm();
    if (month !== 0) { f.compMonth = month; f.compYear = year; f.date = `01/${String(month).padStart(2, "0")}/${year}`; }
    else { f.compYear = year; }
    setForm(f); setEditingId(null); setCompTouched(false); setFormErr(""); setModalOpen(true);
  };
  const openEdit = (it) => {
    setForm({ kind: it.kind, date: isoToBR(it.date), compMonth: it.compMonth, compYear: it.compYear, desc: it.desc, valor: fmtNum(it.value), resp: it.resp, tipo: it.tipo, novoTipo: "", repeatMode: "unico", parcelas: 2, valorModo: "parcela", recMeses: 12 });
    setEditingId(it.id); setCompTouched(true); setFormErr(""); setEditScope("only"); setModalOpen(true);
  };
  const onDateChange = (v) => {
    const masked = maskDate(v);
    setForm((f) => {
      const nf = { ...f, date: masked };
      if (!compTouched) {
        const iso = brToISO(masked);
        if (iso) { const [y, m] = iso.split("-"); nf.compYear = +y; nf.compMonth = +m; }
      }
      return nf;
    });
  };

  const salvarLancamento = () => {
    const val = parseValor(form.valor);
    const isoDate = brToISO(form.date);
    const tipoFinal = form.tipo === "__novo__" ? form.novoTipo.trim() : form.tipo;
    if (!isoDate) return setFormErr("Data inválida — use o formato DD/MM/AAAA.");
    if (!form.desc.trim()) return setFormErr("Informe a descrição.");
    if (isNaN(val) || val <= 0) return setFormErr("Informe um valor válido maior que zero.");
    if (!form.resp.trim()) return setFormErr("Informe o responsável.");
    if (!tipoFinal) return setFormErr("Selecione ou crie um tipo.");

    const nParc = parseInt(form.parcelas, 10);
    const nRec = parseInt(form.recMeses, 10);
    if (!editingId && form.repeatMode === "parcelado" && (isNaN(nParc) || nParc < 2 || nParc > 120))
      return setFormErr("Nº de parcelas deve estar entre 2 e 120.");
    if (!editingId && form.repeatMode === "recorrente" && (isNaN(nRec) || nRec < 2 || nRec > 60))
      return setFormErr("A recorrência deve repetir entre 2 e 60 meses.");

    let nextTypes = customTypes;
    if (form.tipo === "__novo__" && !tipos.includes(tipoFinal)) nextTypes = [...customTypes, tipoFinal];

    const shared = { kind: form.kind, desc: form.desc.trim(), resp: form.resp.trim(), tipo: tipoFinal };
    let nextItems;

    if (editingId) {
      const cur = items.find((i) => i.id === editingId);
      const patchSelf = { ...shared, value: val, date: isoDate, compMonth: +form.compMonth, compYear: +form.compYear };
      if (!cur?.groupId || editScope === "only") {
        nextItems = items.map((i) => (i.id === editingId ? { ...i, ...patchSelf } : i));
      } else {
        const k0 = keyOf(cur);
        nextItems = items.map((i) => {
          if (i.id === editingId) return { ...i, ...patchSelf };
          if (i.groupId !== cur.groupId) return i;
          if (editScope === "all" || keyOf(i) >= k0) return { ...i, ...shared, value: val };
          return i;
        });
      }
    } else {
      const stamp = Date.now();
      const mk = (extra, seq) => ({
        id: `l_${stamp}_${seq}_${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date(stamp + seq).toISOString(), ...shared, ...extra,
      });
      if (form.repeatMode === "parcelado") {
        const gid = `g_${stamp}_${Math.random().toString(36).slice(2, 6)}`;
        let vals;
        if (form.valorModo === "total") {
          const per = Math.floor((val * 100) / nParc) / 100;
          vals = Array(nParc).fill(per);
          vals[nParc - 1] = Math.round((val - per * (nParc - 1)) * 100) / 100;
        } else vals = Array(nParc).fill(val);
        const novos = vals.map((v, i) => {
          const c = addComp(+form.compYear, +form.compMonth, i);
          return mk({ groupId: gid, parc: { n: i + 1, total: nParc }, value: v, date: addMonthsISO(isoDate, i), compMonth: c.m, compYear: c.y }, i);
        });
        nextItems = [...items, ...novos];
      } else if (form.repeatMode === "recorrente") {
        const gid = `g_${stamp}_${Math.random().toString(36).slice(2, 6)}`;
        const novos = Array.from({ length: nRec }, (_, i) => {
          const c = addComp(+form.compYear, +form.compMonth, i);
          return mk({ groupId: gid, recur: true, value: val, date: addMonthsISO(isoDate, i), compMonth: c.m, compYear: c.y }, i);
        });
        nextItems = [...items, ...novos];
      } else {
        nextItems = [...items, mk({ value: val, date: isoDate, compMonth: +form.compMonth, compYear: +form.compYear }, 0)];
      }
    }

    setItems(nextItems); setCustomTypes(nextTypes); persist(nextItems, nextTypes);
    setModalOpen(false);
    setYear(+form.compYear); setMonth(+form.compMonth); setView("lanc");
  };

  const excluir = (id) => {
    const nextItems = items.filter((i) => i.id !== id);
    setItems(nextItems); persist(nextItems, customTypes); setConfirmDeleteId(null);
  };
  const doDeleteGroup = (scope) => {
    if (!delTarget) return;
    const k0 = keyOf(delTarget);
    let nextItems;
    if (scope === "only") nextItems = items.filter((i) => i.id !== delTarget.id);
    else if (scope === "future") nextItems = items.filter((i) => !(i.groupId === delTarget.groupId && keyOf(i) >= k0));
    else nextItems = items.filter((i) => i.groupId !== delTarget.groupId);
    setItems(nextItems); persist(nextItems, customTypes); setDelTarget(null);
  };

  const addTipoCfg = () => {
    const t = newTypeCfg.trim();
    if (!t || tipos.includes(t)) { setNewTypeCfg(""); return; }
    const nt = [...customTypes, t];
    setCustomTypes(nt); persist(items, nt); setNewTypeCfg("");
  };
  const rmTipoCfg = (t) => {
    const nt = customTypes.filter((x) => x !== t);
    setCustomTypes(nt); persist(items, nt);
  };
  const limparTudo = async () => {
    if (wipeStep < 2) { setWipeStep(wipeStep + 1); return; }
    await wipeData();
    setItems([]); setCustomTypes([]); setWipeStep(0); setSaveState("saved");
  };

  const exportCSV = () => {
    const head = "Categoria;Competência;Data;Descrição;Parcela;Tipo;Responsável;Valor";
    const rows = items.filter((i) => i.compYear === year)
      .sort((a, b) => a.date.localeCompare(b.date)).map((i) =>
      [i.kind === "receita" ? "Receita" : "Custo", `${MES_ABR[i.compMonth - 1]}/${i.compYear}`, i.date.split("-").reverse().join("/"),
      `"${(i.desc || "").replace(/"/g, '""')}"`, i.parc ? `${i.parc.n}/${i.parc.total}` : i.recur ? "Fixo" : "",
      i.tipo, i.resp, fmtNum(i.value)].join(";"));
    const blob = new Blob(["\ufeff" + [head, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `faturas_${year}.csv`; a.click();
    URL.revokeObjectURL(a.href);
  };

  /* ---------- backup completo (.json) e restauração ---------- */
  const sanitizeBackup = (raw) => {
    const arr = Array.isArray(raw?.items) ? raw.items : [];
    const okItems = arr.filter((i) =>
      i && typeof i === "object" && i.id && (i.kind === "custo" || i.kind === "receita") &&
      typeof i.value === "number" && isFinite(i.value) && i.value >= 0 &&
      Number.isInteger(i.compMonth) && i.compMonth >= 1 && i.compMonth <= 12 &&
      Number.isInteger(i.compYear) && typeof i.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(i.date)
    ).map((i) => ({
      id: String(i.id), kind: i.kind, date: i.date, compMonth: i.compMonth, compYear: i.compYear,
      desc: String(i.desc || ""), value: Math.round(i.value * 100) / 100,
      resp: String(i.resp || ""), tipo: String(i.tipo || "Outros"),
      ...(i.createdAt ? { createdAt: String(i.createdAt) } : {}),
      ...(i.groupId ? { groupId: String(i.groupId) } : {}),
      ...(i.parc && Number.isInteger(i.parc?.n) && Number.isInteger(i.parc?.total) ? { parc: { n: i.parc.n, total: i.parc.total } } : {}),
      ...(i.recur ? { recur: true } : {}),
    }));
    const okTypes = [...new Set((Array.isArray(raw?.customTypes) ? raw.customTypes : [])
      .filter((t) => typeof t === "string").map((t) => t.trim()).filter((t) => t && t.length <= 40))];
    return { items: okItems, customTypes: okTypes };
  };

  const exportBackup = () => {
    const payload = { v: 2, app: "controlador-faturas", exportedAt: new Date().toISOString(), items, customTypes };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `faturas_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click(); URL.revokeObjectURL(a.href);
  };

  const handleImportFile = (ev) => {
    const file = ev.target.files && ev.target.files[0];
    ev.target.value = ""; // permite reselecionar o mesmo arquivo depois
    if (!file) return;
    setImportErr("");
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const raw = JSON.parse(String(rd.result));
        const clean = sanitizeBackup(raw);
        if (clean.items.length === 0) { setImportErr("Arquivo sem lançamentos válidos — confira se é o backup .json gerado pelo app."); return; }
        setImportPreview({ ...clean, fileName: file.name, exportedAt: raw.exportedAt || raw.updatedAt || null });
      } catch (e) { setImportErr("Não foi possível ler o arquivo — o backup precisa ser o .json gerado pelo app."); }
    };
    rd.onerror = () => setImportErr("Falha ao ler o arquivo.");
    rd.readAsText(file);
  };

  const applyImport = (mode) => {
    if (!importPreview) return;
    let nextItems, nextTypes;
    if (mode === "replace") {
      nextItems = importPreview.items;
      nextTypes = importPreview.customTypes;
    } else {
      const ids = new Set(items.map((i) => i.id));
      nextItems = [...items, ...importPreview.items.filter((i) => !ids.has(i.id))];
      nextTypes = [...new Set([...customTypes, ...importPreview.customTypes])];
    }
    setItems(nextItems); setCustomTypes(nextTypes); persist(nextItems, nextTypes);
    setImportPreview(null); setWipeStep(0);
  };

  /* PDF = impressão nativa da página (o navegador oferece "Salvar como PDF").
     Se o tema escuro estiver ativo, troca para claro antes e restaura depois. */
  const printPDF = () => {
    const wasDark = dark;
    setPrintTs(new Date());
    const fire = () => {
      const restore = () => { window.removeEventListener("afterprint", restore); if (wasDark) setDark(true); };
      window.addEventListener("afterprint", restore);
      window.print();
      setTimeout(restore, 1500); // fallback caso afterprint não dispare
    };
    if (wasDark) { setDark(false); setTimeout(fire, 160); } else fire();
  };

  /* ---------- estilos base ---------- */
  const micro = { fontFamily: MONO, fontSize: 10, letterSpacing: "0.09em", textTransform: "uppercase", color: T.faint, fontWeight: 500 };
  const tnum = { fontVariantNumeric: "tabular-nums" };
  const inputSt = { width: "100%", padding: "10px 12px", borderRadius: 10, border: `1px solid ${T.line}`, background: T.surface, color: T.ink, fontSize: 13.5, outline: "none", fontFamily: "inherit", transition: "border-color .15s, box-shadow .15s" };
  const lbl = { ...micro, display: "block", marginBottom: 6 };
  const btnInk = { display: "inline-flex", alignItems: "center", gap: 8, background: T.inkBtnBg, color: T.inkBtnFg, border: "1px solid transparent", borderRadius: 10, padding: "10px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", transition: "opacity .15s" };
  const btnGhost = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, background: "transparent", color: T.sub, border: `1px solid ${T.line}`, borderRadius: 10, padding: "9px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", transition: "all .15s" };
  const iconBtn = { width: 32, height: 32, display: "inline-flex", alignItems: "center", justifyContent: "center", background: "transparent", color: T.sub, border: `1px solid ${T.line}`, borderRadius: 9, cursor: "pointer", transition: "all .15s", padding: 0 };
  const chip = (act) => ({ fontSize: 12, fontWeight: 600, padding: "6px 12px", borderRadius: 9, cursor: "pointer", fontFamily: "inherit", transition: "all .15s", background: act ? T.inkBtnBg : "transparent", color: act ? T.inkBtnFg : T.sub, border: `1px solid ${act ? "transparent" : T.line}` });

  const saldoCor = (v, has = true) => (!has ? T.faint : v > 0 ? T.good : v < 0 ? T.bad : T.faint);
  const money = (v, signed = true) => `${signed && v < 0 ? "−" : signed && v > 0 ? "+" : ""}R$ ${fmtNum(Math.abs(v))}`;

  const showComp = month === 0;
  const gridCols = showComp
    ? "64px 58px minmax(200px, 1.9fr) minmax(90px, 1fr) minmax(90px, 1fr) 132px 66px"
    : "64px minmax(220px, 1.9fr) minmax(90px, 1fr) minmax(90px, 1fr) 132px 66px";

  const MiniTip = ({ active, payload, label }) => (active && payload && payload.length ? (
    <div style={{ background: T.tt, color: T.ttFg, borderRadius: 8, padding: "8px 11px", fontFamily: MONO, fontSize: 11, lineHeight: 1.7 }}>
      <div style={{ fontWeight: 600, opacity: 0.7, marginBottom: 2 }}>{label} {year}</div>
      {payload.map((p) => <div key={p.name} style={tnum}>{p.name === "Receitas" ? "+" : "−"} {fmtBRL(p.value)}</div>)}
    </div>
  ) : null);

  const printPeriodo = view === "anual" ? `Resumo ${year}` : view === "config" ? "Ajustes" : `${month === 0 ? "Ano" : MESES[month - 1]} ${year}`;

  /* ============================================================
     RENDER
     ============================================================ */
  return (
    <div className="app-root" style={{ fontFamily: "'Instrument Sans', system-ui, sans-serif", minHeight: "100vh", background: T.bg, color: T.ink, transition: "background .3s, color .3s" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Sans:ital,wght@0,400..700;1,400..700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        ::selection { background: ${dark ? "rgba(242,243,243,0.2)" : "rgba(16,18,20,0.12)"}; }
        input, select, button { font-family: inherit; }
        input:focus, select:focus { border-color: ${T.ink} !important; box-shadow: 0 0 0 3px ${T.focus}; }
        .srch:focus { box-shadow: none !important; }
        button:focus-visible { outline: 2px solid ${T.ink}; outline-offset: 2px; }
        select option { background: ${T.surface}; color: ${T.ink}; }
        .row { transition: background .1s; }
        .row:hover { background: ${T.hover}; }
        .row .acts { opacity: .35; transition: opacity .12s; }
        .row:hover .acts { opacity: 1; }
        .gh:hover { color: ${T.ink}; border-color: ${T.ink}; }
        .ib:hover { color: ${T.ink}; border-color: ${T.ink}; }
        .rail { scrollbar-width: none; -ms-overflow-style: none; }
        .rail::-webkit-scrollbar { display: none; }
        .cols { display: grid; grid-template-columns: 1fr; gap: 44px; }
        @media (min-width: 900px) { .cols { grid-template-columns: 1.55fr 1fr; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        .print-only { display: none; }
        @media print {
          @page { margin: 12mm; }
          * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .no-print, .acts { display: none !important; }
          .print-only { display: block !important; }
          .app-root { background: #fff !important; min-height: 0 !important; }
          .wrap { max-width: 100% !important; padding: 0 !important; }
          .ledger-wrap { overflow: visible !important; }
          .ledger-min { min-width: 0 !important; }
          .lg-m { grid-template-columns: 54px minmax(0, 2fr) minmax(56px, 1fr) minmax(56px, 1fr) 100px !important; gap: 8px !important; }
          .lg-a { grid-template-columns: 54px 48px minmax(0, 2fr) minmax(56px, 1fr) minmax(56px, 1fr) 100px !important; gap: 8px !important; }
          .row, .lgrid { break-inside: avoid; }
          svg { max-width: 100% !important; height: auto !important; }
        }
      `}</style>

      <div className="wrap" style={{ maxWidth: 1080, margin: "0 auto", padding: "0 24px 72px" }}>

        {/* ============ TOPO ============ */}
        <header style={{ display: "flex", alignItems: "stretch", justifyContent: "space-between", gap: 16, borderBottom: `1px solid ${T.line}`, minHeight: 60, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.02em" }}>Faturas</span>
            {saveState === "saved" && <span title="Alterações salvas" style={{ width: 6, height: 6, borderRadius: 3, background: T.good }} />}
            {saveState === "saving" && <span style={{ ...micro, fontSize: 9.5 }}>salvando…</span>}
            {saveState === "error" && <span style={{ ...micro, fontSize: 9.5, color: T.bad }}>erro ao salvar</span>}
          </div>

          <nav style={{ display: "flex", alignItems: "stretch", gap: 22, order: 3, flexBasis: "100%", justifyContent: "flex-start" }} className="navtabs no-print">
            {[{ id: "lanc", l: "Lançamentos" }, { id: "anual", l: "Resumo" }, { id: "config", l: "Ajustes" }].map((t) => (
              <button key={t.id} onClick={() => setView(t.id)}
                style={{ background: "none", border: "none", cursor: "pointer", padding: "14px 2px", fontSize: 13, fontWeight: 600, color: view === t.id ? T.ink : T.faint, borderBottom: `2px solid ${view === t.id ? T.ink : "transparent"}`, marginBottom: -1, transition: "color .15s" }}>
                {t.l}
              </button>
            ))}
          </nav>

          <div className="no-print" style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
              <button className="ib" onClick={() => setYear(year - 1)} title="Ano anterior" style={{ ...iconBtn, width: 26, height: 26, border: "none" }}><Ic name="chevL" size={14} /></button>
              <span style={{ fontFamily: MONO, fontSize: 13, fontWeight: 600, ...tnum }}>{year}</span>
              <button className="ib" onClick={() => setYear(year + 1)} title="Próximo ano" style={{ ...iconBtn, width: 26, height: 26, border: "none" }}><Ic name="chevR" size={14} /></button>
            </div>
            <button className="ib" onClick={printPDF} title="Salvar em PDF (impressão da página)" style={iconBtn}>
              <Ic name="printer" size={14} />
            </button>
            <button className="ib" onClick={() => setDark(!dark)} title={dark ? "Tema claro" : "Tema escuro"} style={iconBtn}>
              <Ic name={dark ? "sun" : "moon"} size={14} />
            </button>
          </div>
        </header>

        <div className="print-only" style={{ padding: "14px 0 6px", fontFamily: MONO, fontSize: 10.5, color: T.faint, letterSpacing: "0.06em", textTransform: "uppercase" }}>
          Faturas · {printPeriodo} · gerado em {(printTs || new Date()).toLocaleDateString("pt-BR")} {(printTs || new Date()).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
        </div>

        {!storageOk && !loading && (
          <div className="no-print" style={{ ...micro, color: T.warn, padding: "10px 0", borderBottom: `1px solid ${T.lineSoft}` }}>
            persistência indisponível — os dados valem apenas para esta sessão
          </div>
        )}

        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: "120px 0" }}>
            <span style={{ width: 22, height: 22, borderRadius: "50%", border: `2px solid ${T.lineSoft}`, borderTopColor: T.ink, animation: "spin .7s linear infinite" }} />
            <span style={micro}>carregando</span>
          </div>
        ) : (
          <>
            {/* ============ LANÇAMENTOS ============ */}
            {view === "lanc" && (
              <>
                {/* herói: saldo */}
                <FadeIn delay={20}>
                  <section style={{ padding: "34px 0 22px" }}>
                    <div style={micro}>Saldo · {month === 0 ? "ano" : MESES[month - 1]} {year}</div>
                    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 20, flexWrap: "wrap", marginTop: 10 }}>
                      <span style={{ fontSize: "clamp(34px, 6vw, 46px)", fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1, color: saldoCor(kpi.salM, monthItems.length > 0), ...tnum }}>
                        {money(kpi.salM)}
                      </span>
                      <div className="no-print" style={{ display: "flex", gap: 10 }}>
                        <button className="gh" onClick={exportCSV} title={`Exportar CSV (${year})`} style={{ ...btnGhost, padding: "10px 12px" }}><Ic name="download" size={14} /></button>
                        <button onClick={openNew} style={btnInk}><Ic name="plus" size={14} />Novo lançamento</button>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginTop: 14, fontSize: 13, color: T.sub, ...tnum }}>
                      <span><b style={{ color: T.good, fontWeight: 600 }}>+R$ {fmtNum(kpi.recM)}</b> receitas</span>
                      <span><b style={{ color: T.bad, fontWeight: 600 }}>−R$ {fmtNum(kpi.cusM)}</b> custos</span>
                      <span style={{ color: T.faint }}>·</span>
                      <span style={{ color: T.faint }}>ano: <b style={{ color: saldoCor(kpi.salA, yearItems.length > 0), fontWeight: 600 }}>{money(kpi.salA)}</b></span>
                    </div>
                  </section>
                </FadeIn>

                {/* trilho de meses — navegação + leitura de saldo */}
                <FadeIn delay={60}>
                  <nav className="rail" style={{ display: "flex", overflowX: "auto", borderTop: `1px solid ${T.line}`, borderBottom: `1px solid ${T.line}` }}>
                    {[{ n: 0, l: "Ano" }, ...MES_ABR.map((m, i) => ({ n: i + 1, l: m }))].map((tab) => {
                      const d = tab.n === 0
                        ? { saldo: kpi.salA, qtd: yearItems.length }
                        : { saldo: chartData[tab.n - 1].saldo, qtd: chartData[tab.n - 1].qtd };
                      const act = month === tab.n;
                      return (
                        <button key={tab.n} onClick={() => setMonth(tab.n)}
                          style={{ flex: "1 0 auto", minWidth: 52, display: "flex", flexDirection: "column", alignItems: "center", gap: 7, padding: "12px 8px 14px", background: "none", border: "none", borderBottom: `2px solid ${act ? T.ink : "transparent"}`, marginBottom: -1, cursor: "pointer" }}>
                          <span style={{ ...micro, fontSize: 10, color: act ? T.ink : T.faint, fontWeight: act ? 600 : 500 }}>{tab.l}</span>
                          <span title={d.qtd ? `${d.qtd} lançamento(s) · saldo ${fmtBRL(d.saldo)}` : "sem lançamentos"}
                            style={{ width: 16, height: 3, borderRadius: 2, background: d.qtd === 0 ? T.lineSoft : saldoCor(d.saldo) }} />
                        </button>
                      );
                    })}
                  </nav>
                </FadeIn>

                {/* filtros */}
                <FadeIn delay={100}>
                  <div className="no-print" style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", padding: "18px 0 6px" }}>
                    <div style={{ position: "relative", flex: "1 1 220px", minWidth: 180 }}>
                      <span style={{ position: "absolute", left: 2, top: "50%", transform: "translateY(-50%)", color: T.faint, display: "flex" }}><Ic name="search" size={14} /></span>
                      <input className="srch" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar descrição, responsável ou tipo"
                        style={{ width: "100%", background: "transparent", border: "none", borderBottom: `1px solid ${T.line}`, borderRadius: 0, padding: "9px 4px 9px 24px", fontSize: 13, color: T.ink, outline: "none", transition: "border-color .15s" }} />
                    </div>
                    {[{ id: "all", l: "Todos" }, { id: "receita", l: "Receitas" }, { id: "custo", l: "Custos" }].map((c) => (
                      <button key={c.id} onClick={() => setKindFilter(c.id)} style={chip(kindFilter === c.id)}>{c.l}</button>
                    ))}
                    {responsaveis.length > 0 && (
                      <select value={respFilter} onChange={(e) => setRespFilter(e.target.value)}
                        style={{ background: "transparent", color: T.sub, border: `1px solid ${T.line}`, borderRadius: 9, padding: "6px 10px", fontSize: 12, fontWeight: 600, cursor: "pointer", outline: "none" }}>
                        <option value="all">Todos os responsáveis</option>
                        {responsaveis.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    )}
                  </div>
                </FadeIn>

                {/* razão / ledger */}
                <FadeIn delay={140}>
                  <div className="ledger-wrap" style={{ overflowX: "auto" }}>
                    <div className="ledger-min" style={{ minWidth: showComp ? 760 : 700 }}>
                      <div className={`lgrid ${showComp ? "lg-a" : "lg-m"}`} style={{ display: "grid", gridTemplateColumns: gridCols, gap: 12, padding: "12px 0 10px", borderBottom: `1px solid ${T.line}` }}>
                        <span style={micro}>Data</span>
                        {showComp && <span style={micro}>Comp</span>}
                        <span style={micro}>Descrição</span>
                        <span style={micro}>Tipo</span>
                        <span style={micro}>Responsável</span>
                        <span style={{ ...micro, textAlign: "right" }}>Valor</span>
                        <span className="acts" />
                      </div>

                      {filtered.length === 0 ? (
                        <div style={{ padding: "64px 20px", textAlign: "center" }}>
                          <div style={{ ...micro, marginBottom: 10 }}>sem lançamentos</div>
                          <div style={{ fontSize: 13.5, color: T.sub, marginBottom: 20 }}>
                            Nada registrado {month === 0 ? `em ${year}` : `em ${MESES[month - 1].toLowerCase()} de ${year}`}.
                          </div>
                          <button className="no-print" onClick={openNew} style={btnInk}><Ic name="plus" size={14} />Adicionar lançamento</button>
                        </div>
                      ) : filtered.map((it) => {
                        const rec = it.kind === "receita";
                        const cor = rec ? T.good : T.bad;
                        return (
                          <div key={it.id} className={`row lgrid ${showComp ? "lg-a" : "lg-m"}`} style={{ display: "grid", gridTemplateColumns: gridCols, gap: 12, alignItems: "center", padding: "13px 0", borderBottom: `1px solid ${T.lineSoft}` }}>
                            <span style={{ fontFamily: MONO, fontSize: 11.5, color: T.sub, ...tnum }}>{fmtData(it.date)}</span>
                            {showComp && <span style={{ fontFamily: MONO, fontSize: 10.5, color: T.faint }}>{MES_ABR[it.compMonth - 1].toLowerCase()}/{String(it.compYear).slice(2)}</span>}
                            <span style={{ display: "flex", alignItems: "center", gap: 8, overflow: "hidden" }}>
                              <span style={{ fontSize: 13.5, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.desc}</span>
                              {it.parc && <span title={`Parcela ${it.parc.n} de ${it.parc.total}`} style={{ fontFamily: MONO, fontSize: 9.5, fontWeight: 500, padding: "2px 6px", borderRadius: 6, border: `1px solid ${T.line}`, color: T.sub, whiteSpace: "nowrap", ...tnum }}>{it.parc.n}/{it.parc.total}</span>}
                              {it.recur && <span title="Lançamento fixo mensal" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontFamily: MONO, fontSize: 9.5, fontWeight: 500, padding: "2px 6px", borderRadius: 6, border: `1px solid ${T.line}`, color: T.sub, whiteSpace: "nowrap" }}><Ic name="repeat" size={9} />fixo</span>}
                            </span>
                            <span style={{ fontSize: 12.5, color: T.sub, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.tipo}</span>
                            <span style={{ fontSize: 12.5, color: T.sub, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.resp}</span>
                            <span style={{ textAlign: "right", fontSize: 13.5, fontWeight: 600, color: cor, ...tnum }}>{rec ? "+" : "−"}R$ {fmtNum(it.value)}</span>
                            <span className="acts" style={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
                              {confirmDeleteId === it.id ? (
                                <>
                                  <button title="Confirmar exclusão" onClick={() => excluir(it.id)} style={{ ...iconBtn, width: 27, height: 27, border: "none", color: T.bad }}><Ic name="check" size={14} /></button>
                                  <button title="Cancelar" onClick={() => setConfirmDeleteId(null)} style={{ ...iconBtn, width: 27, height: 27, border: "none" }}><Ic name="x" size={13} /></button>
                                </>
                              ) : (
                                <>
                                  <button className="ib" title="Editar" onClick={() => openEdit(it)} style={{ ...iconBtn, width: 27, height: 27, border: "none" }}><Ic name="edit" size={13} /></button>
                                  <button title="Excluir" onClick={() => (it.groupId ? setDelTarget(it) : setConfirmDeleteId(it.id))} style={{ ...iconBtn, width: 27, height: 27, border: "none" }}
                                    onMouseEnter={(e) => (e.currentTarget.style.color = T.bad)} onMouseLeave={(e) => (e.currentTarget.style.color = T.sub)}>
                                    <Ic name="trash" size={13} />
                                  </button>
                                </>
                              )}
                            </span>
                          </div>
                        );
                      })}

                      {filtered.length > 0 && (
                        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, padding: "13px 0", fontFamily: MONO, fontSize: 10.5, color: T.faint, ...tnum }}>
                          <span>{filtered.length} de {monthItems.length} lançamentos</span>
                          <span style={{ display: "flex", gap: 16 }}>
                            <span style={{ color: T.good }}>+{fmtNum(soma(filtered, "receita"))}</span>
                            <span style={{ color: T.bad }}>−{fmtNum(soma(filtered, "custo"))}</span>
                            <span style={{ color: saldoCor(soma(filtered, "receita") - soma(filtered, "custo")) }}>= {fmtNum(soma(filtered, "receita") - soma(filtered, "custo"))}</span>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </FadeIn>
              </>
            )}

            {/* ============ RESUMO ANUAL ============ */}
            {view === "anual" && (
              <>
                <FadeIn delay={20}>
                  <section style={{ padding: "34px 0 26px" }}>
                    <div style={micro}>Resumo · {year}</div>
                    <div style={{ fontSize: "clamp(30px, 5vw, 40px)", fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1, marginTop: 10, color: saldoCor(kpi.salA, yearItems.length > 0), ...tnum }}>
                      {money(kpi.salA)}
                    </div>
                    <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginTop: 14, fontSize: 13, color: T.sub, ...tnum }}>
                      <span><b style={{ color: T.good, fontWeight: 600 }}>+R$ {fmtNum(kpi.recA)}</b> receitas</span>
                      <span><b style={{ color: T.bad, fontWeight: 600 }}>−R$ {fmtNum(kpi.cusA)}</b> custos</span>
                      <span style={{ color: T.faint }}>· {yearItems.length} lançamentos</span>
                    </div>
                  </section>
                </FadeIn>

                <FadeIn delay={60}>
                  <div style={{ borderTop: `1px solid ${T.line}`, paddingTop: 22, marginBottom: 44 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
                      <span style={micro}>Receitas × custos por mês</span>
                      <span style={{ display: "flex", gap: 14 }}>
                        {[[T.good, "receitas"], [T.bad, "custos"]].map(([c, l]) => (
                          <span key={l} style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: MONO, fontSize: 10, color: T.faint }}>
                            <span style={{ width: 7, height: 7, borderRadius: 2, background: c }} />{l}
                          </span>
                        ))}
                      </span>
                    </div>
                    <div style={{ height: 210 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} barGap={3}>
                          <CartesianGrid stroke={T.lineSoft} vertical={false} />
                          <XAxis dataKey="mes" tick={{ fontSize: 10, fill: T.faint, fontFamily: MONO }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fontSize: 10, fill: T.faint, fontFamily: MONO }} axisLine={false} tickLine={false} width={44} tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toLocaleString("pt-BR")}k` : v)} />
                          <Tooltip content={<MiniTip />} cursor={{ fill: dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.035)" }} />
                          <Bar dataKey="Receitas" fill={T.good} radius={[2, 2, 0, 0]} maxBarSize={10} />
                          <Bar dataKey="Custos" fill={T.bad} radius={[2, 2, 0, 0]} maxBarSize={10} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </FadeIn>

                <FadeIn delay={120}>
                  <div className="cols">
                    {/* tabela mensal */}
                    <div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 44px", gap: 10, padding: "0 0 10px", borderBottom: `1px solid ${T.line}` }}>
                        <span style={micro}>Mês</span>
                        <span style={{ ...micro, textAlign: "right" }}>Receitas</span>
                        <span style={{ ...micro, textAlign: "right" }}>Custos</span>
                        <span style={{ ...micro, textAlign: "right" }}>Saldo</span>
                        <span style={{ ...micro, textAlign: "right" }}>Itens</span>
                      </div>
                      {chartData.map((m, i) => (
                        <div key={i} className="row" onClick={() => { setMonth(i + 1); setView("lanc"); }}
                          style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 44px", gap: 10, padding: "11px 0", borderBottom: `1px solid ${T.lineSoft}`, fontSize: 12.5, cursor: "pointer", alignItems: "center", ...tnum }}>
                          <span style={{ fontWeight: 600 }}>{MESES[i]}</span>
                          <span style={{ textAlign: "right", color: m.Receitas ? T.good : T.faint }}>{m.Receitas ? fmtNum(m.Receitas) : "—"}</span>
                          <span style={{ textAlign: "right", color: m.Custos ? T.bad : T.faint }}>{m.Custos ? fmtNum(m.Custos) : "—"}</span>
                          <span style={{ textAlign: "right", fontWeight: 600, color: m.qtd === 0 ? T.faint : saldoCor(m.saldo) }}>{m.qtd ? fmtNum(m.saldo) : "—"}</span>
                          <span style={{ textAlign: "right", fontFamily: MONO, fontSize: 10.5, color: T.faint }}>{m.qtd || "—"}</span>
                        </div>
                      ))}
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 44px", gap: 10, padding: "12px 0", fontSize: 12.5, fontWeight: 700, ...tnum }}>
                        <span>Total</span>
                        <span style={{ textAlign: "right", color: T.good }}>{fmtNum(kpi.recA)}</span>
                        <span style={{ textAlign: "right", color: T.bad }}>{fmtNum(kpi.cusA)}</span>
                        <span style={{ textAlign: "right", color: saldoCor(kpi.salA, yearItems.length > 0) }}>{fmtNum(kpi.salA)}</span>
                        <span style={{ textAlign: "right", fontFamily: MONO, fontSize: 10.5, color: T.faint }}>{yearItems.length}</span>
                      </div>
                    </div>

                    {/* custos por tipo */}
                    <div>
                      <div style={{ ...micro, padding: "0 0 10px", borderBottom: `1px solid ${T.line}` }}>Custos por tipo</div>
                      {custosPorTipo.length === 0 ? (
                        <div style={{ fontSize: 12.5, color: T.faint, padding: "20px 0" }}>Nenhum custo registrado no ano.</div>
                      ) : custosPorTipo.map((t) => {
                        const share = t.total / custosPorTipo[0].total;
                        return (
                          <div key={t.tipo} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 0", borderBottom: `1px solid ${T.lineSoft}` }}>
                            <span style={{ fontSize: 12.5, fontWeight: 500, width: 96, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.tipo}</span>
                            <span style={{ flex: 1, height: 3, borderRadius: 2, background: T.lineSoft, overflow: "hidden" }}>
                              <span style={{ display: "block", height: "100%", width: `${Math.max(share * 100, 3)}%`, borderRadius: 2, background: T.bad, transition: "width .4s ease" }} />
                            </span>
                            <span style={{ fontFamily: MONO, fontSize: 11, color: T.sub, ...tnum }}>{fmtNum(t.total)}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </FadeIn>
              </>
            )}

            {/* ============ AJUSTES ============ */}
            {view === "config" && (
              <>
                <FadeIn delay={20}>
                  <section style={{ padding: "34px 0 8px" }}>
                    <div style={micro}>Ajustes</div>
                    <div style={{ fontSize: 15, color: T.sub, marginTop: 10 }}>Tipos de lançamento e gestão dos dados.</div>
                  </section>
                </FadeIn>

                <FadeIn delay={60}>
                  <div style={{ borderTop: `1px solid ${T.line}`, padding: "22px 0", marginTop: 18 }}>
                    <div style={{ ...micro, marginBottom: 14 }}>Tipos de lançamento</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 16 }}>
                      {TIPOS_PADRAO.map((t) => (
                        <span key={t} style={{ fontFamily: MONO, fontSize: 10.5, padding: "4px 9px", borderRadius: 7, border: `1px solid ${T.lineSoft}`, color: T.faint }}>{t}</span>
                      ))}
                      {customTypes.map((t) => (
                        <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontFamily: MONO, fontSize: 10.5, padding: "4px 6px 4px 9px", borderRadius: 7, border: `1px solid ${T.line}`, color: T.ink }}>
                          {t}
                          <button onClick={() => rmTipoCfg(t)} title="Remover tipo" style={{ border: "none", background: "transparent", cursor: "pointer", color: T.faint, display: "flex", padding: 0 }}><Ic name="x" size={10} /></button>
                        </span>
                      ))}
                    </div>
                    <div className="no-print" style={{ display: "flex", gap: 10, maxWidth: 440 }}>
                      <input value={newTypeCfg} onChange={(e) => setNewTypeCfg(e.target.value)} placeholder="Novo tipo (ex.: Pet, Assinaturas…)" style={inputSt} />
                      <button onClick={addTipoCfg} style={{ ...btnInk, whiteSpace: "nowrap" }}>Adicionar</button>
                    </div>
                    <p style={{ fontSize: 11.5, color: T.faint, marginTop: 12 }}>Remover um tipo personalizado não altera lançamentos já cadastrados com ele.</p>
                  </div>
                </FadeIn>

                <FadeIn delay={120}>
                  <div style={{ borderTop: `1px solid ${T.line}`, padding: "22px 0" }}>
                    <div style={{ ...micro, marginBottom: 6 }}>Dados</div>
                    <div style={{ maxWidth: 440 }}>
                      {[
                        ["Lançamentos cadastrados", items.length],
                        ["Anos com movimentação", [...new Set(items.map((i) => i.compYear))].length || 0],
                        ["Responsáveis distintos", respTodos.length],
                        ["Tipos personalizados", customTypes.length],
                        ["Persistência", storageOk ? "ativa entre sessões" : "somente memória"],
                      ].map(([l, v], i) => (
                        <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${T.lineSoft}`, fontSize: 13 }}>
                          <span style={{ color: T.sub }}>{l}</span>
                          <span style={{ fontFamily: MONO, fontSize: 11.5, fontWeight: 500, ...tnum }}>{v}</span>
                        </div>
                      ))}
                    </div>
                    <div className="no-print" style={{ marginTop: 20 }}>
                      <div style={{ ...micro, marginBottom: 10 }}>Backup e restauração</div>
                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                        <button className="gh" onClick={exportBackup} style={btnGhost}><Ic name="download" size={14} />Baixar backup (.json)</button>
                        <label className="gh" style={{ ...btnGhost, cursor: "pointer" }}>
                          <Ic name="upload" size={14} />Restaurar backup
                          <input type="file" accept=".json,application/json" onChange={handleImportFile} style={{ display: "none" }} />
                        </label>
                      </div>
                      {importErr && (
                        <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12, fontWeight: 600, color: T.bad, marginTop: 10 }}>
                          <Ic name="alert" size={13} />{importErr}
                        </div>
                      )}
                      <p style={{ fontSize: 11.5, color: T.faint, marginTop: 10, maxWidth: 520 }}>
                        O .json restaura os dados exatamente como estavam (inclui parcelas, grupos e tipos). O CSV é para planilha — não serve para restauração.
                      </p>
                    </div>

                    <div className="no-print" style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
                      <button className="gh" onClick={exportCSV} style={btnGhost}><Ic name="download" size={14} />Exportar CSV · {year}</button>
                      <button onClick={limparTudo}
                        style={{ ...btnGhost, color: T.bad, borderColor: wipeStep > 0 ? T.bad : T.line, background: wipeStep > 0 ? T.badSoft : "transparent" }}>
                        <Ic name="trash" size={13} />
                        {wipeStep === 0 ? "Limpar todos os dados" : wipeStep === 1 ? "Tem certeza? Clique de novo" : "Última confirmação — apagar tudo"}
                      </button>
                      {wipeStep > 0 && <button className="gh" onClick={() => setWipeStep(0)} style={btnGhost}>Cancelar</button>}
                    </div>
                  </div>
                </FadeIn>
              </>
            )}
          </>
        )}
      </div>

      {/* ============ MODAL NOVO/EDITAR ============ */}
      {modalOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(8,9,10,0.55)", backdropFilter: "blur(3px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: 16 }}>
          <div style={{ background: T.surface, border: `1px solid ${T.line}`, borderRadius: 16, width: "min(560px, 96vw)", maxHeight: "92vh", overflow: "auto", padding: 24, boxShadow: "0 24px 64px rgba(0,0,0,0.28)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.01em" }}>{editingId ? "Editar lançamento" : "Novo lançamento"}</span>
              <button className="ib" onClick={() => setModalOpen(false)} style={{ ...iconBtn, width: 30, height: 30, border: "none" }}><Ic name="x" size={16} /></button>
            </div>

            {/* Custo | Receita */}
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              {[{ id: "custo", l: "Custo", ic: "trendDown", c: T.bad, soft: T.badSoft }, { id: "receita", l: "Receita", ic: "trendUp", c: T.good, soft: T.goodSoft }].map((k) => {
                const act = form.kind === k.id;
                return (
                  <button key={k.id} onClick={() => setForm({ ...form, kind: k.id })}
                    style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "11px 0", borderRadius: 10, fontSize: 13.5, fontWeight: 600, cursor: "pointer", transition: "all .15s", background: act ? k.soft : "transparent", color: act ? k.c : T.sub, border: `1.5px solid ${act ? k.c : T.line}` }}>
                    <Ic name={k.ic} size={14} />{k.l}
                  </button>
                );
              })}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
              <div>
                <label style={lbl}>Data do item</label>
                <input value={form.date} onChange={(e) => onDateChange(e.target.value)} placeholder="DD/MM/AAAA" inputMode="numeric" maxLength={10} style={{ ...inputSt, ...tnum }} />
              </div>
              <div>
                <label style={lbl}>Competência</label>
                <div style={{ display: "flex", gap: 6 }}>
                  <select value={form.compMonth} onChange={(e) => { setCompTouched(true); setForm({ ...form, compMonth: +e.target.value }); }} style={{ ...inputSt, cursor: "pointer" }}>
                    {MESES.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
                  </select>
                  <select value={form.compYear} onChange={(e) => { setCompTouched(true); setForm({ ...form, compYear: +e.target.value }); }} style={{ ...inputSt, width: 92, cursor: "pointer" }}>
                    {anos.map((a) => <option key={a} value={a}>{a}</option>)}
                    {!anos.includes(+form.compYear) && <option value={form.compYear}>{form.compYear}</option>}
                  </select>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={lbl}>Descrição</label>
              <input value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} placeholder={form.kind === "receita" ? "Ex.: Salário de julho" : "Ex.: Compras do mês no mercado"} style={inputSt} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
              <div>
                <label style={lbl}>Valor (R$)</label>
                <input value={form.valor} onChange={(e) => setForm({ ...form, valor: maskBRL(e.target.value) })}
                  placeholder="0,00" inputMode="numeric" style={{ ...inputSt, fontWeight: 600, ...tnum }} />
              </div>
              <div>
                <label style={lbl}>Responsável</label>
                <input value={form.resp} onChange={(e) => setForm({ ...form, resp: e.target.value })} placeholder="Ex.: Ana" list="lista-resp" style={inputSt} />
                <datalist id="lista-resp">{respTodos.map((r) => <option key={r} value={r} />)}</datalist>
              </div>
            </div>

            {!editingId && (
              <div style={{ marginBottom: 14 }}>
                <label style={lbl}>Repetição</label>
                <div style={{ display: "flex", gap: 6 }}>
                  {[{ id: "unico", l: "Único" }, { id: "parcelado", l: "Parcelado", ic: "layers" }, { id: "recorrente", l: "Fixo mensal", ic: "repeat" }].map((r) => {
                    const act = form.repeatMode === r.id;
                    return (
                      <button key={r.id} onClick={() => setForm({ ...form, repeatMode: r.id })}
                        style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "9px 4px", borderRadius: 10, fontSize: 12.5, fontWeight: 600, cursor: "pointer", transition: "all .15s", background: act ? T.inkBtnBg : "transparent", color: act ? T.inkBtnFg : T.sub, border: `1px solid ${act ? "transparent" : T.line}` }}>
                        {r.ic && <Ic name={r.ic} size={12} />}{r.l}
                      </button>
                    );
                  })}
                </div>

                {form.repeatMode === "parcelado" && (() => {
                  const v = parseValor(form.valor); const n = parseInt(form.parcelas, 10);
                  const ok = !isNaN(v) && v > 0 && !isNaN(n) && n >= 2;
                  const per = ok ? (form.valorModo === "total" ? v / n : v) : 0;
                  const tot = ok ? (form.valorModo === "total" ? v : v * n) : 0;
                  const fim = ok ? addComp(+form.compYear, +form.compMonth, n - 1) : null;
                  return (
                    <div style={{ marginTop: 12 }}>
                      <div style={{ display: "grid", gridTemplateColumns: "110px 1fr", gap: 8 }}>
                        <div>
                          <label style={lbl}>Nº de parcelas</label>
                          <input type="number" min={2} max={120} value={form.parcelas} onChange={(e) => setForm({ ...form, parcelas: e.target.value })} style={{ ...inputSt, ...tnum }} />
                        </div>
                        <div>
                          <label style={lbl}>O valor informado é</label>
                          <select value={form.valorModo} onChange={(e) => setForm({ ...form, valorModo: e.target.value })} style={{ ...inputSt, cursor: "pointer" }}>
                            <option value="parcela">o valor de cada parcela</option>
                            <option value="total">o total da compra</option>
                          </select>
                        </div>
                      </div>
                      <p style={{ fontFamily: MONO, fontSize: 10.5, color: ok ? T.sub : T.faint, marginTop: 10, ...tnum }}>
                        {ok && fim
                          ? `${n}× de ${fmtBRL(per)} · total ${fmtBRL(tot)} · ${MES_ABR[form.compMonth - 1].toLowerCase()}/${form.compYear} → ${MES_ABR[fim.m - 1].toLowerCase()}/${fim.y}`
                          : "informe o valor e o nº de parcelas para ver o resumo"}
                      </p>
                    </div>
                  );
                })()}

                {form.repeatMode === "recorrente" && (() => {
                  const n = parseInt(form.recMeses, 10);
                  const ok = !isNaN(n) && n >= 2;
                  const fim = ok ? addComp(+form.compYear, +form.compMonth, n - 1) : null;
                  return (
                    <div style={{ marginTop: 12 }}>
                      <div style={{ display: "flex", gap: 8, alignItems: "flex-end", flexWrap: "wrap" }}>
                        <div style={{ width: 130 }}>
                          <label style={lbl}>Repetir por (meses)</label>
                          <input type="number" min={2} max={60} value={form.recMeses} onChange={(e) => setForm({ ...form, recMeses: e.target.value })} style={{ ...inputSt, ...tnum }} />
                        </div>
                        {+form.compMonth < 12 && (
                          <button className="gh" onClick={() => setForm({ ...form, recMeses: 13 - +form.compMonth })} style={{ ...btnGhost, padding: "10px 12px", fontSize: 12 }}>Até Dez/{form.compYear}</button>
                        )}
                      </div>
                      <p style={{ fontFamily: MONO, fontSize: 10.5, color: ok ? T.sub : T.faint, marginTop: 10, ...tnum }}>
                        {ok && fim
                          ? `${n} lançamentos com o mesmo valor · ${MES_ABR[form.compMonth - 1].toLowerCase()}/${form.compYear} → ${MES_ABR[fim.m - 1].toLowerCase()}/${fim.y}`
                          : "informe por quantos meses repete (mín. 2)"}
                      </p>
                    </div>
                  );
                })()}
              </div>
            )}

            <div style={{ marginBottom: 4 }}>
              <label style={lbl}>Tipo</label>
              <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })} style={{ ...inputSt, cursor: "pointer" }}>
                <option value="">Selecione um tipo…</option>
                {tipos.map((t) => <option key={t} value={t}>{t}</option>)}
                <option value="__novo__">— Criar novo tipo —</option>
              </select>
              {form.tipo === "__novo__" && (
                <input value={form.novoTipo} onChange={(e) => setForm({ ...form, novoTipo: e.target.value })} placeholder="Nome do novo tipo" style={{ ...inputSt, marginTop: 8 }} autoFocus />
              )}
            </div>

            {editingId && editItem?.groupId && (
              <div style={{ marginTop: 14 }}>
                <label style={lbl}>Aplicar alterações em</label>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {[{ id: "only", l: "Somente esta" }, { id: "future", l: "Esta e futuras" }, { id: "all", l: "Todas do grupo" }].map((s) => (
                    <button key={s.id} onClick={() => setEditScope(s.id)} style={chip(editScope === s.id)}>{s.l}</button>
                  ))}
                </div>
                <p style={{ fontSize: 11.5, color: T.faint, marginTop: 8, lineHeight: 1.5 }}>
                  {editItem.parc ? `Parcela ${editItem.parc.n}/${editItem.parc.total}. ` : "Lançamento fixo mensal. "}
                  Data e competência valem apenas para esta ocorrência; os demais campos seguem a opção acima.
                </p>
              </div>
            )}

            {formErr && (
              <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, fontWeight: 600, color: T.bad, marginTop: 14 }}>
                <Ic name="alert" size={13} />{formErr}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 22, paddingTop: 16, borderTop: `1px solid ${T.lineSoft}` }}>
              <button className="gh" onClick={() => setModalOpen(false)} style={btnGhost}>Cancelar</button>
              <button onClick={salvarLancamento} style={btnInk}>{editingId ? "Salvar alterações" : "Adicionar"}</button>
            </div>
          </div>
        </div>
      )}

      {/* ============ MODAL EXCLUSÃO DE GRUPO ============ */}
      {delTarget && (() => {
        const g = items.filter((i) => i.groupId === delTarget.groupId);
        const fut = g.filter((i) => keyOf(i) >= keyOf(delTarget)).length;
        return (
          <div style={{ position: "fixed", inset: 0, background: "rgba(8,9,10,0.55)", backdropFilter: "blur(3px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 60, padding: 16 }}>
            <div style={{ background: T.surface, border: `1px solid ${T.line}`, borderRadius: 16, width: "min(400px, 94vw)", padding: 24, boxShadow: "0 24px 64px rgba(0,0,0,0.28)" }}>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>Excluir lançamento</div>
              <p style={{ fontSize: 13, color: T.sub, marginBottom: 4 }}>
                <b style={{ color: T.ink }}>{delTarget.desc}</b>
                <span style={{ fontFamily: MONO, fontSize: 10.5, marginLeft: 8, color: T.faint }}>
                  {delTarget.parc ? `${delTarget.parc.n}/${delTarget.parc.total}` : "fixo"} · {MES_ABR[delTarget.compMonth - 1].toLowerCase()}/{delTarget.compYear}
                </span>
              </p>
              <p style={{ fontSize: 12, color: T.faint, marginBottom: 18 }}>Faz parte de um grupo com {g.length} ocorrências.</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                <button onClick={() => doDeleteGroup("only")} style={{ ...btnGhost, justifyContent: "center", color: T.bad }}>Somente esta ocorrência</button>
                <button onClick={() => doDeleteGroup("future")} style={{ ...btnGhost, justifyContent: "center", color: T.bad }}>Esta e as futuras ({fut})</button>
                <button onClick={() => doDeleteGroup("all")} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, background: T.bad, color: "#fff", border: "1px solid transparent", borderRadius: 10, padding: "10px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>Todas as {g.length} ocorrências</button>
                <button className="gh" onClick={() => setDelTarget(null)} style={{ ...btnGhost, justifyContent: "center" }}>Cancelar</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ============ MODAL RESTAURAR BACKUP ============ */}
      {importPreview && (() => {
        const ids = new Set(items.map((i) => i.id));
        const novos = importPreview.items.filter((i) => !ids.has(i.id)).length;
        return (
          <div style={{ position: "fixed", inset: 0, background: "rgba(8,9,10,0.55)", backdropFilter: "blur(3px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 60, padding: 16 }}>
            <div style={{ background: T.surface, border: `1px solid ${T.line}`, borderRadius: 16, width: "min(430px, 94vw)", padding: 24, boxShadow: "0 24px 64px rgba(0,0,0,0.28)" }}>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>Restaurar backup</div>
              <p style={{ fontSize: 13, color: T.sub, marginBottom: 4, overflowWrap: "anywhere" }}>
                <b style={{ color: T.ink }}>{importPreview.fileName}</b>
              </p>
              <p style={{ fontFamily: MONO, fontSize: 10.5, color: T.faint, marginBottom: 14, ...tnum }}>
                {importPreview.items.length} lançamentos · {importPreview.customTypes.length} tipos
                {importPreview.exportedAt ? ` · exportado em ${new Date(importPreview.exportedAt).toLocaleDateString("pt-BR")}` : ""}
              </p>
              <p style={{ fontSize: 12.5, color: T.sub, marginBottom: 16 }}>
                Hoje você tem <b style={tnum}>{items.length}</b> lançamentos. Como quer importar?
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                <button onClick={() => applyImport("merge")} style={{ ...btnInk, justifyContent: "center" }}>Mesclar — adicionar {novos} novos</button>
                <button onClick={() => applyImport("replace")} style={{ ...btnGhost, justifyContent: "center", color: T.bad }}>Substituir tudo pelos {importPreview.items.length} do backup</button>
                <button className="gh" onClick={() => setImportPreview(null)} style={{ ...btnGhost, justifyContent: "center" }}>Cancelar</button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
