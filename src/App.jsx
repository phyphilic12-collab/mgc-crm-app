/**
 * MGC CRM — Maa Guru Commercial
 * Supabase-ready · Auth · Dynamic Users · Shared Data · Task Assignment · Common Tag
 *
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │  BACKEND SETUP GUIDE                                                    │
 * │                                                                         │
 * │  1. Create a Supabase project at https://supabase.com                  │
 * │  2. Run schema.sql in the SQL editor                                    │
 * │  3. Create a .env file with:                                            │
 * │       VITE_SUPABASE_URL=https://your-project.supabase.co               │
 * │       VITE_SUPABASE_ANON_KEY=your-anon-key                             │
 * │  4. npm install @supabase/supabase-js                                  │
 * │  5. Import supabaseClient.js from the companion file                   │
 * │                                                                         │
 * │  Without env vars the app runs in LOCAL-ONLY demo mode.                │
 * └─────────────────────────────────────────────────────────────────────────┘
 */

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  LayoutDashboard, Building2, Briefcase, GitBranch, CheckSquare, Search,
  Plus, MapPin, Phone, Mail, Linkedin, X, ChevronLeft, ChevronRight,
  Clock, Crosshair, Settings, AlertCircle, CalendarClock, Trash2, Pencil,
  MessageSquare, IndianRupee, ChevronDown, Filter, RotateCcw, Users, Check,
  LogOut, UserPlus, Shield, Eye, EyeOff, ArrowRightLeft, Bell,
} from "lucide-react";

/* ============================================================================
   SUPABASE CLIENT  (swap for real credentials via env)
============================================================================ */
// This inline shim lets the app run as a local-only demo without Supabase set up.
// When real env vars are present it will use the real Supabase client.
let supabase = null;
try {
  const url = import.meta?.env?.VITE_SUPABASE_URL;
  const key = import.meta?.env?.VITE_SUPABASE_ANON_KEY;
  if (url && key && url.startsWith("https://")) {
    // Dynamic import so the bundle doesn't break without the package
    const { createClient } = await import("@supabase/supabase-js");
    supabase = createClient(url, key);
  }
} catch (_) { /* running in demo/local mode */ }

const SUPABASE_ENABLED = !!supabase;

/* ============================================================================
   CONSTANTS
============================================================================ */
const MICRO_MARKETS = [
  "Lucknow – BBD Road","Lucknow – Kapurthala","Lucknow – Patrakar Puram",
  "Lucknow – Gomti Nagar","Lucknow – Hazratganj","Lucknow – Alambagh",
  "Ayodhya","Gorakhpur","Varanasi","Prayagraj","Faizabad","Barabanki",
];
const SECTORS = ["Pharmacy","QSR / Café","Apparels","Banking","Grocery","Electronics","Other"];
const ACTIVITY_TYPES = ["Phone Call","WhatsApp Update","In-Person Meeting","Site Visit","Document Shared"];
const URGENCY = ["High","Medium","Low"];
const TASK_STATUS = ["Pending","Completed","Rescheduled"];
const INVOICE_STATUS = ["Unsent","Pending","Paid"];
const FLOORS = ["Ground","1st","2nd","3rd","Basement"];
const COMMON_ASSIGNEE = "__common__";

const STAGES = [
  { id:"sourced",     label:"Sourced",          color:"slate"   },
  { id:"contacted",   label:"Initial Contact",  color:"sky"     },
  { id:"site_visit",  label:"Site Visit",       color:"cyan"    },
  { id:"loi",         label:"LOI Issued",       color:"indigo"  },
  { id:"negotiation", label:"Negotiation",      color:"violet"  },
  { id:"fitout",      label:"Fit-Out",          color:"amber"   },
  { id:"active",      label:"Active Lease",     color:"emerald" },
  { id:"dead",        label:"Dead / Rejected",  color:"rose"    },
];
const stageOf = (id) => STAGES.find((s) => s.id === id) || STAGES[0];

const COLOR = {
  slate:   { soft:"bg-slate-50",   chip:"bg-slate-100 text-slate-700",   dot:"bg-slate-400",   bar:"bg-slate-400",   ring:"border-slate-200" },
  sky:     { soft:"bg-sky-50",     chip:"bg-sky-100 text-sky-700",       dot:"bg-sky-500",     bar:"bg-sky-500",     ring:"border-sky-200"   },
  cyan:    { soft:"bg-cyan-50",    chip:"bg-cyan-100 text-cyan-700",     dot:"bg-cyan-500",    bar:"bg-cyan-500",    ring:"border-cyan-200"  },
  indigo:  { soft:"bg-indigo-50",  chip:"bg-indigo-100 text-indigo-700", dot:"bg-indigo-500",  bar:"bg-indigo-500",  ring:"border-indigo-200"},
  violet:  { soft:"bg-violet-50",  chip:"bg-violet-100 text-violet-700", dot:"bg-violet-500",  bar:"bg-violet-500",  ring:"border-violet-200"},
  amber:   { soft:"bg-amber-50",   chip:"bg-amber-100 text-amber-800",   dot:"bg-amber-500",   bar:"bg-amber-500",   ring:"border-amber-200" },
  emerald: { soft:"bg-emerald-50", chip:"bg-emerald-100 text-emerald-700",dot:"bg-emerald-500",bar:"bg-emerald-500", ring:"border-emerald-200"},
  rose:    { soft:"bg-rose-50",    chip:"bg-rose-100 text-rose-700",     dot:"bg-rose-500",    bar:"bg-rose-500",    ring:"border-rose-200"  },
  teal:    { soft:"bg-teal-50",    chip:"bg-teal-100 text-teal-700",     dot:"bg-teal-500",    bar:"bg-teal-500",    ring:"border-teal-200"  },
};

/* ============================================================================
   HELPERS
============================================================================ */
const uid = (p="id") => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2,7)}`;
const todayISO = () => new Date().toISOString().slice(0,10);
const inDays = (n) => { const d=new Date(); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10); };
const inr = (n) => {
  if (n==null||n===""||isNaN(n)) return "—";
  const x=Number(n);
  if (x>=10000000) return `₹${(x/10000000).toFixed(2)} Cr`;
  if (x>=100000) return `₹${(x/100000).toFixed(2)} L`;
  return `₹${x.toLocaleString("en-IN")}`;
};
const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}) : "—";
const fmtDateTime = (iso) => iso ? new Date(iso).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}) : "—";
const timeAgo = (iso) => {
  const s=Math.floor((Date.now()-new Date(iso).getTime())/1000);
  if (s<60) return "just now";
  const m=Math.floor(s/60); if (m<60) return `${m}m ago`;
  const h=Math.floor(m/60); if (h<24) return `${h}h ago`;
  const d=Math.floor(h/24); return `${d}d ago`;
};
const initials = (name="") => name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();
const avatarColor = (name="") => {
  const colors=["bg-violet-500","bg-sky-500","bg-emerald-500","bg-amber-500","bg-rose-500","bg-indigo-500","bg-teal-500"];
  return colors[name.charCodeAt(0)%colors.length];
};

/* ============================================================================
   LOCAL STORAGE LAYER  (fallback when Supabase not configured)
============================================================================ */
const LS_KEY = "mgc_crm_v2";
const loadLocal = () => { try { const r=localStorage.getItem(LS_KEY); if(r) return JSON.parse(r); } catch(_){} return null; };
const saveLocal = (s) => { try { localStorage.setItem(LS_KEY,JSON.stringify(s)); } catch(_){} };

/* ============================================================================
   DEMO SEED  (used when no saved state and no Supabase)
============================================================================ */
const makeSeed = () => {
  const u1=uid("u"), u2=uid("u"), u3=uid("u");
  const p1=uid("prop"), p2=uid("prop"), p3=uid("prop");
  const b1=uid("brand"), b2=uid("brand"), b3=uid("brand");
  const d1=uid("deal"), d2=uid("deal"), d3=uid("deal");
  const now = new Date().toISOString();
  return {
    // Auth sessions are ephemeral — seed gives you pre-created users
    users: [
      { id:u1, name:"Shubham Verma",  email:"shubham@mgc.in",  role:"admin",  passwordHash:"demo123", createdAt:now },
      { id:u2, name:"Keshav Singh",   email:"keshav@mgc.in",   role:"field",  passwordHash:"demo123", createdAt:now },
      { id:u3, name:"Anjali Mishra",  email:"anjali@mgc.in",   role:"field",  passwordHash:"demo123", createdAt:now },
    ],
    session: null, // { userId }
    properties: [
      { id:p1, createdBy:u1, assigneeId:u1, market:"Lucknow – Gomti Nagar", address:"Vibhuti Khand, near HCL Tower",
        lat:26.8585, lng:81.0073, landlord:"S. K. Agarwal", phone:"+919415012345", phone2:"", email:"skagarwal@example.com",
        carpet:1200, frontage:22, floor:"Ground", ceiling:12, rent:120, power:25, water:true,
        taxOk:true, mapApproved:true, fireNoc:false, clu:"Commercial",
        images:[], notes:"Corner unit, high footfall.", createdAt:now, updatedAt:now, updatedBy:u1 },
      { id:p2, createdBy:u2, assigneeId:COMMON_ASSIGNEE, market:"Lucknow – BBD Road", address:"Faizabad Road, opposite BBD University",
        lat:26.8743, lng:81.0521, landlord:"Meena Tripathi", phone:"+919839067890", phone2:"+915223456789", email:"",
        carpet:850, frontage:18, floor:"Ground", ceiling:11, rent:95, power:15, water:true,
        taxOk:true, mapApproved:false, fireNoc:false, clu:"Pending",
        images:[], notes:"", createdAt:now, updatedAt:now, updatedBy:u2 },
      { id:p3, createdBy:u1, assigneeId:u3, market:"Ayodhya", address:"Naya Ghat, main road",
        lat:26.7956, lng:82.1947, landlord:"Ramesh Yadav", phone:"+919005034567", phone2:"", email:"ramesh.y@example.com",
        carpet:2200, frontage:35, floor:"Ground", ceiling:14, rent:80, power:40, water:true,
        taxOk:false, mapApproved:true, fireNoc:true, clu:"Commercial",
        images:[], notes:"Large format, suits anchor brand.", createdAt:now, updatedAt:now, updatedBy:u1 },
    ],
    brands: [
      { id:b1, createdBy:u1, assigneeId:u1, name:"Tata 1mg", sector:"Pharmacy", kdm:"Vikram Nair", kdmPhone:"+919900011111",
        linkedin:"", email:"expansion@tata1mg.example", markets:"Lucknow, Ayodhya",
        areaMin:500, areaMax:1000, frontageMin:15, budget:110, createdAt:now, updatedAt:now, updatedBy:u1 },
      { id:b2, createdBy:u2, assigneeId:COMMON_ASSIGNEE, name:"Apollo Pharmacy", sector:"Pharmacy", kdm:"Sneha Rao", kdmPhone:"+919900022222",
        linkedin:"", email:"realestate@apollo.example", markets:"Lucknow – Gomti Nagar, Hazratganj",
        areaMin:600, areaMax:1200, frontageMin:18, budget:130, createdAt:now, updatedAt:now, updatedBy:u2 },
      { id:b3, createdBy:u3, assigneeId:u3, name:"Chai Point", sector:"QSR / Café", kdm:"Arjun Mehta", kdmPhone:"+919900033333",
        linkedin:"", email:"sites@chaipoint.example", markets:"Lucknow – BBD Road, Gomti Nagar",
        areaMin:300, areaMax:700, frontageMin:12, budget:90, createdAt:now, updatedAt:now, updatedBy:u3 },
    ],
    deals: [
      { id:d1, createdBy:u1, assigneeId:u1, propertyId:p1, brandId:b2, stage:"negotiation",
        monthlyValue:144000, commissionPct:4, invoiceStatus:"Unsent",
        handoverDate:"", rentFreeDays:"", rentStartDate:"", deadReason:"",
        logs:[
          { id:uid("log"), type:"Site Visit", userId:u1, ts:new Date(Date.now()-86400000*2).toISOString(), notes:"KDM visited. Liked frontage; wants final rent at ₹115/sq ft." },
          { id:uid("log"), type:"Phone Call", userId:u1, ts:new Date(Date.now()-3600000*5).toISOString(), notes:"Negotiating CAM and lock-in. Apollo legal to review draft LOI this week." },
        ], createdAt:now, updatedAt:now, updatedBy:u1 },
      { id:d2, createdBy:u2, assigneeId:COMMON_ASSIGNEE, propertyId:p2, brandId:b3, stage:"site_visit",
        monthlyValue:80750, commissionPct:4, invoiceStatus:"Unsent",
        handoverDate:"", rentFreeDays:"", rentStartDate:"", deadReason:"",
        logs:[
          { id:uid("log"), type:"WhatsApp Update", userId:u2, ts:new Date(Date.now()-3600000*26).toISOString(), notes:"Shared photos. Site visit confirmed for Friday." },
        ], createdAt:now, updatedAt:now, updatedBy:u2 },
      { id:d3, createdBy:u1, assigneeId:u3, propertyId:p3, brandId:b1, stage:"fitout",
        monthlyValue:176000, commissionPct:5, invoiceStatus:"Pending",
        handoverDate:inDays(-10), rentFreeDays:45, rentStartDate:inDays(35), deadReason:"",
        logs:[
          { id:uid("log"), type:"Document Shared", userId:u1, ts:new Date(Date.now()-86400000*12).toISOString(), notes:"Signed LOI exchanged. Handover done, fit-out underway." },
        ], createdAt:now, updatedAt:now, updatedBy:u1 },
    ],
    tasks: [
      { id:uid("task"), createdBy:u1, assignedTo:u1, title:"Call Apollo legal on LOI draft", desc:"Confirm lock-in and CAM clauses.", linkType:"deal", linkId:d1, due:todayISO(), urgency:"High", status:"Pending", createdAt:now },
      { id:uid("task"), createdBy:u1, assignedTo:u2, title:"Site visit — Chai Point at BBD Road", desc:"Carry measuring tape and power load sheet.", linkType:"deal", linkId:d2, due:inDays(1), urgency:"Medium", status:"Pending", createdAt:now },
      { id:uid("task"), createdBy:u2, assignedTo:u2, title:"Collect Fire NOC copy — Gomti Nagar", desc:"", linkType:"property", linkId:p1, due:inDays(3), urgency:"Medium", status:"Pending", createdAt:now },
      { id:uid("task"), createdBy:u3, assignedTo:u1, title:"Follow up rent commencement — Ayodhya", desc:"Tata 1mg fit-out progress check.", linkType:"deal", linkId:d3, due:inDays(6), urgency:"Low", status:"Pending", createdAt:now },
    ],
  };
};

/* ============================================================================
   UI PRIMITIVES
============================================================================ */
const Label = ({children}) => <span className="block text-xs font-medium text-slate-500 mb-1">{children}</span>;
const Input = (p) => <input {...p} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100" />;
const Textarea = (p) => <textarea {...p} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100" />;
const Select = ({children,...p}) => (
  <div className="relative">
    <select {...p} className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 pr-9 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100">{children}</select>
    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
  </div>
);
const Toggle = ({on,onChange,label}) => (
  <button type="button" onClick={()=>onChange(!on)} className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-left">
    <span className="text-sm text-slate-700">{label}</span>
    <span className={`relative h-5 w-9 rounded-full transition ${on?"bg-emerald-500":"bg-slate-300"}`}>
      <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${on?"left-[18px]":"left-0.5"}`} />
    </span>
  </button>
);
const Btn = ({variant="primary",className="",...p}) => {
  const base="inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2.5 text-sm font-medium transition active:scale-[.98] disabled:opacity-40";
  const v={
    primary:"bg-slate-900 text-white hover:bg-slate-800",
    ghost:"bg-white text-slate-700 border border-slate-200 hover:bg-slate-50",
    danger:"bg-rose-600 text-white hover:bg-rose-500",
    amber:"bg-amber-500 text-white hover:bg-amber-400",
    teal:"bg-teal-600 text-white hover:bg-teal-500",
  }[variant];
  return <button {...p} className={`${base} ${v} ${className}`} />;
};
const Chip = ({color="slate",children}) => (
  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${COLOR[color]?.chip || COLOR.slate.chip}`}>{children}</span>
);
const Pillbtn = ({active,onClick,children}) => (
  <button onClick={onClick} className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition ${active?"border-slate-900 bg-slate-900 text-white":"border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>{children}</button>
);

/** Avatar bubble */
const Avatar = ({name,size="sm"}) => {
  const sz = size==="lg" ? "h-10 w-10 text-sm" : size==="md" ? "h-8 w-8 text-xs" : "h-6 w-6 text-[10px]";
  return (
    <span className={`inline-flex items-center justify-center rounded-full font-bold text-white ${sz} ${avatarColor(name)}`}>
      {initials(name)}
    </span>
  );
};

/** Assignee badge — shows "Common" for shared items */
const AssigneeBadge = ({assigneeId, users}) => {
  if (assigneeId === COMMON_ASSIGNEE) {
    return <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2 py-0.5 text-[11px] font-medium text-teal-700"><ArrowRightLeft className="h-3 w-3"/>Common</span>;
  }
  const u = users?.find(x=>x.id===assigneeId);
  if (!u) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
      <Avatar name={u.name} size="xs" />{u.name.split(" ")[0]}
    </span>
  );
};

function Sheet({title,onClose,children,footer}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} />
      <div className="relative flex max-h-[92vh] w-full flex-col rounded-t-2xl bg-white shadow-xl sm:max-w-lg sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4">{children}</div>
        {footer && <div className="border-t border-slate-100 px-4 py-3">{footer}</div>}
      </div>
    </div>
  );
}

const Empty = ({icon:Icon,title,hint}) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
    <Icon className="mb-3 h-8 w-8 text-slate-300" />
    <p className="text-sm font-medium text-slate-700">{title}</p>
    {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
  </div>
);

const CallLink = ({phone,children}) => phone
  ? <a href={`tel:${phone}`} className="inline-flex items-center gap-1.5 text-slate-700 underline-offset-2 hover:text-slate-900 hover:underline">{children}</a>
  : <span className="text-slate-400">—</span>;

/* ============================================================================
   ASSIGNEE SELECT  (reused in all three entity forms)
============================================================================ */
function AssigneeSelect({value, onChange, users, label="Assignee"}) {
  return (
    <div>
      <Label>{label}</Label>
      <Select value={value} onChange={e=>onChange(e.target.value)}>
        <option value={COMMON_ASSIGNEE}>🤝 Common (shared)</option>
        {users.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}
      </Select>
    </div>
  );
}

/* ============================================================================
   LOGIN SCREEN
============================================================================ */
function LoginScreen({users, onLogin, onShowRegister}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setErr(""); setLoading(true);
    await new Promise(r=>setTimeout(r,400)); // tiny UX delay

    if (SUPABASE_ENABLED) {
      const { error } = await supabase.auth.signInWithPassword({email, password});
      if (error) { setErr(error.message); setLoading(false); return; }
      // onLogin will be called by the auth state listener in App
    } else {
      // Local demo mode — match email + passwordHash
      const u = users.find(x=>x.email.toLowerCase()===email.toLowerCase() && x.passwordHash===password);
      if (!u) { setErr("Email or password is incorrect. Try demo123."); setLoading(false); return; }
      onLogin(u.id);
    }
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-[14px] font-bold tracking-tight text-amber-400">MGC</div>
          <div className="text-center">
            <h1 className="text-lg font-semibold text-slate-900">MGC CRM</h1>
            <p className="text-sm text-slate-400">Maa Guru Commercial</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Sign in</h2>

          {!SUPABASE_ENABLED && (
            <div className="mb-4 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2.5 text-xs text-amber-700">
              <strong>Demo mode</strong> — Supabase not configured. Use password <code className="font-mono bg-amber-100 px-1 rounded">demo123</code> for any account.
            </div>
          )}

          <div className="space-y-3">
            <div>
              <Label>Email</Label>
              <Input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@mgc.in" onKeyDown={e=>e.key==="Enter"&&submit()} />
            </div>
            <div>
              <Label>Password</Label>
              <div className="relative">
                <Input type={showPw?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" onKeyDown={e=>e.key==="Enter"&&submit()} />
                <button type="button" onClick={()=>setShowPw(v=>!v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">
                  {showPw ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
                </button>
              </div>
            </div>
            {err && <p className="flex items-center gap-1.5 text-xs text-rose-600"><AlertCircle className="h-3.5 w-3.5"/>{err}</p>}
            <Btn className="w-full mt-1" onClick={submit} disabled={loading}>{loading?"Signing in…":"Sign in"}</Btn>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4">
            <p className="text-center text-xs text-slate-500">
              New team member?{" "}
              <button onClick={onShowRegister} className="font-medium text-slate-900 hover:underline">Create account</button>
            </p>
          </div>
        </div>

        {/* Demo quick-login hints */}
        {!SUPABASE_ENABLED && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Quick sign-in (demo)</p>
            <div className="space-y-1.5">
              {users.map(u=>(
                <button key={u.id} onClick={()=>{setEmail(u.email);setPassword("demo123");}} className="flex w-full items-center gap-2 rounded-lg border border-slate-100 px-3 py-2 text-left hover:bg-slate-50">
                  <Avatar name={u.name} size="sm"/>
                  <div>
                    <p className="text-xs font-medium text-slate-800">{u.name}</p>
                    <p className="text-[10px] text-slate-400">{u.email} · {u.role}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   REGISTER SCREEN  (creates new team members)
============================================================================ */
function RegisterScreen({onBack, onRegister}) {
  const [f, setF] = useState({name:"",email:"",password:"",role:"field"});
  const set = (k,v) => setF(s=>({...s,[k]:v}));
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!f.name||!f.email||!f.password) { setErr("All fields are required."); return; }
    if (f.password.length < 6) { setErr("Password must be at least 6 characters."); return; }
    setErr(""); setLoading(true);
    await new Promise(r=>setTimeout(r,400));
    onRegister({ id:uid("u"), name:f.name, email:f.email.toLowerCase(), role:f.role, passwordHash:f.password, createdAt:new Date().toISOString() });
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-[14px] font-bold tracking-tight text-amber-400">MGC</div>
          <h1 className="text-lg font-semibold text-slate-900">Create account</h1>
          <p className="text-sm text-slate-400">Join the MGC CRM team</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
          <div><Label>Full name</Label><Input value={f.name} onChange={e=>set("name",e.target.value)} placeholder="Shubham Verma"/></div>
          <div><Label>Work email</Label><Input type="email" value={f.email} onChange={e=>set("email",e.target.value)} placeholder="shubham@mgc.in"/></div>
          <div>
            <Label>Password</Label>
            <Input type="password" value={f.password} onChange={e=>set("password",e.target.value)} placeholder="min. 6 characters"/>
          </div>
          <div>
            <Label>Role</Label>
            <Select value={f.role} onChange={e=>set("role",e.target.value)}>
              <option value="field">Field Agent</option>
              <option value="admin">Admin / Co-Founder</option>
            </Select>
          </div>
          {err && <p className="flex items-center gap-1.5 text-xs text-rose-600"><AlertCircle className="h-3.5 w-3.5"/>{err}</p>}
          <Btn className="w-full" onClick={submit} disabled={loading}>{loading?"Creating…":"Create account"}</Btn>
          <p className="text-center text-xs text-slate-500">
            Already have an account?{" "}
            <button onClick={onBack} className="font-medium text-slate-900 hover:underline">Sign in</button>
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   MAIN APP
============================================================================ */
export default function App() {
  const [state, setState] = useState(null);
  const [view, setView] = useState({name:"dashboard"});
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(null);
  const [authScreen, setAuthScreen] = useState("login"); // "login" | "register"

  // PWA meta
  useEffect(()=>{
    document.title="MGC CRM";
    [
      {name:"apple-mobile-web-app-capable",content:"yes"},
      {name:"apple-mobile-web-app-status-bar-style",content:"black-translucent"},
      {name:"mobile-web-app-capable",content:"yes"},
    ].forEach(tag=>{
      let el=document.querySelector(`meta[name="${tag.name}"]`);
      if(!el){el=document.createElement("meta");el.setAttribute("name",tag.name);document.head.appendChild(el);}
      el.setAttribute("content",tag.content);
    });
  },[]);

  // Boot: load from localStorage or seed
  useEffect(()=>{
    const saved = loadLocal();
    setState(saved || makeSeed());
  },[]);

  // Persist to localStorage on every state change
  const first = useRef(true);
  useEffect(()=>{
    if(!state) return;
    if(first.current){first.current=false;return;}
    saveLocal(state);
  },[state]);

  // Supabase auth listener
  useEffect(()=>{
    if(!SUPABASE_ENABLED||!supabase) return;
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,session)=>{
      if(session?.user) {
        setState(s=>{
          if(!s) return s;
          // Find or create the matching local user
          const existing = s.users.find(u=>u.email===session.user.email);
          const userId = existing?.id || session.user.id;
          return {...s, session:{userId}};
        });
      } else {
        setState(s=>s?{...s,session:null}:s);
      }
    });
    return ()=>subscription.unsubscribe();
  },[]);

  if(!state) return <div className="flex h-screen items-center justify-center bg-slate-50 text-sm text-slate-400">Loading MGC CRM…</div>;

  const currentSession = state.session;

  // Not logged in
  if(!currentSession) {
    if(authScreen==="register") {
      return (
        <RegisterScreen
          onBack={()=>setAuthScreen("login")}
          onRegister={(newUser)=>{
            setState(s=>({...s, users:[...s.users, newUser]}));
            setAuthScreen("login");
          }}
        />
      );
    }
    return (
      <LoginScreen
        users={state.users}
        onLogin={(userId)=>{
          setState(s=>({...s, session:{userId}}));
          setView({name:"dashboard"});
        }}
        onShowRegister={()=>setAuthScreen("register")}
      />
    );
  }

  const me = state.users.find(u=>u.id===currentSession.userId) || state.users[0];
  const isAdmin = me?.role==="admin";
  const userName = (id) => {
    if(id===COMMON_ASSIGNEE) return "Common";
    return state.users.find(u=>u.id===id)?.name || "—";
  };
  const userById = (id) => state.users.find(u=>u.id===id);

  const logout = async () => {
    if(SUPABASE_ENABLED) await supabase.auth.signOut();
    setState(s=>({...s,session:null}));
  };

  // All data is shared — everyone sees everything
  // (Supabase RLS will enforce per-row security when configured)
  const allData = {
    properties: state.properties,
    brands: state.brands,
    deals: state.deals,
    tasks: state.tasks,
  };

  /* ---------- CRUD helpers ---------- */
  const upd = (fn) => setState(s=>({...s,...fn(s)}));

  const saveProperty = (p) => upd(s=>({
    properties: p.id
      ? s.properties.map(x=>x.id===p.id ? {...p, updatedAt:new Date().toISOString(), updatedBy:me.id} : x)
      : [{...p, id:uid("prop"), createdBy:me.id, createdAt:new Date().toISOString(), updatedAt:new Date().toISOString(), updatedBy:me.id}, ...s.properties],
  }));
  const delProperty = (id) => upd(s=>({
    properties:s.properties.filter(x=>x.id!==id),
    deals:s.deals.filter(d=>d.propertyId!==id),
  }));

  const saveBrand = (b) => upd(s=>({
    brands: b.id
      ? s.brands.map(x=>x.id===b.id ? {...b, updatedAt:new Date().toISOString(), updatedBy:me.id} : x)
      : [{...b, id:uid("brand"), createdBy:me.id, createdAt:new Date().toISOString(), updatedAt:new Date().toISOString(), updatedBy:me.id}, ...s.brands],
  }));
  const delBrand = (id) => upd(s=>({
    brands:s.brands.filter(x=>x.id!==id),
    deals:s.deals.filter(d=>d.brandId!==id),
  }));

  const saveDeal = (d) => upd(s=>({
    deals: d.id
      ? s.deals.map(x=>x.id===d.id ? {...d, updatedAt:new Date().toISOString(), updatedBy:me.id} : x)
      : [{...d, id:uid("deal"), createdBy:me.id, logs:[], createdAt:new Date().toISOString(), updatedAt:new Date().toISOString(), updatedBy:me.id}, ...s.deals],
  }));
  const setStage = (id,stage) => upd(s=>({deals:s.deals.map(d=>d.id===id?{...d,stage,updatedAt:new Date().toISOString(),updatedBy:me.id}:d)}));
  const delDeal = (id) => upd(s=>({deals:s.deals.filter(d=>d.id!==id)}));

  const addLog = (parentType,parentId,log) => upd(s=>{
    const entry={...log, id:uid("log"), userId:me.id, ts:new Date().toISOString()};
    if(parentType==="deal") return {deals:s.deals.map(d=>d.id===parentId?{...d,logs:[entry,...(d.logs||[])]}:d)};
    return {properties:s.properties.map(p=>p.id===parentId?{...p,logs:[entry,...(p.logs||[])]}:p)};
  });

  const saveTask = (t) => upd(s=>({
    tasks: t.id
      ? s.tasks.map(x=>x.id===t.id ? {...t, updatedAt:new Date().toISOString()} : x)
      : [{...t, id:uid("task"), createdBy:me.id, createdAt:new Date().toISOString()}, ...s.tasks],
  }));
  const setTaskStatus = (id,status) => upd(s=>({tasks:s.tasks.map(t=>t.id===id?{...t,status}:t)}));
  const delTask = (id) => upd(s=>({tasks:s.tasks.filter(t=>t.id!==id)}));

  const saveUser = (u) => upd(s=>({users: u.id ? s.users.map(x=>x.id===u.id?u:x) : [...s.users,{...u,id:uid("u"),createdAt:new Date().toISOString()}]}));
  const delUser = (id) => upd(s=>({users:s.users.filter(u=>u.id!==id)}));

  const propById = (id) => state.properties.find(p=>p.id===id);
  const brandById = (id) => state.brands.find(b=>b.id===id);

  const nav = [
    {id:"dashboard", label:"Home",     icon:LayoutDashboard},
    {id:"properties",label:"Property", icon:Building2},
    {id:"brands",    label:"Brands",   icon:Briefcase},
    {id:"pipeline",  label:"Pipeline", icon:GitBranch},
    {id:"tasks",     label:"Tasks",    icon:CheckSquare},
  ];

  const ctx = {
    state, allData, me, isAdmin, userName, userById, view, setView, query, setModal,
    propById, brandById, saveProperty, delProperty, saveBrand, delBrand,
    saveDeal, setStage, delDeal, addLog, saveTask, setTaskStatus, delTask,
    saveUser, delUser, logout,
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 select-none pb-safe">
      {/* ── Top header ── */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur pt-safe">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-900 text-[11px] font-bold tracking-tight text-amber-400">MGC</div>
            <div className="hidden leading-tight sm:block">
              <p className="text-sm font-semibold text-slate-900">MGC CRM</p>
              <p className="text-[10px] text-slate-400">Maa Guru Commercial</p>
            </div>
          </div>

          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search properties, brands…"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-slate-300 focus:bg-white" />
          </div>

          {/* Logged-in user chip */}
          <button onClick={()=>setView({name:"settings"})} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 hover:bg-slate-50">
            <Avatar name={me?.name||""} size="sm"/>
            <span className="hidden text-xs font-medium text-slate-700 sm:block">{me?.name?.split(" ")[0]}</span>
          </button>
        </div>
      </header>

      <div className="mx-auto flex max-w-5xl">
        {/* ── Desktop sidebar nav ── */}
        <nav className="sticky top-[57px] hidden h-[calc(100vh-57px)] w-44 shrink-0 flex-col gap-1 border-r border-slate-200 p-3 sm:flex">
          {nav.map(n=>(
            <button key={n.id} onClick={()=>{setView({name:n.id});setQuery("");}}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium ${view.name===n.id?"bg-slate-900 text-white":"text-slate-600 hover:bg-slate-100"}`}>
              <n.icon className="h-4 w-4"/>{n.label}
            </button>
          ))}
          <div className="flex-1"/>
          <button onClick={()=>setView({name:"settings"})} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
            <Settings className="h-4 w-4"/>Settings
          </button>
        </nav>

        {/* ── Main content ── */}
        <main className="w-full flex-1 px-4 pb-28 pt-4 sm:pb-8">
          {query.trim() ? <SearchResults ctx={ctx} />
            : view.name==="dashboard"  ? <Dashboard ctx={ctx} />
            : view.name==="properties" ? <Properties ctx={ctx} />
            : view.name==="property"   ? <PropertyDetail ctx={ctx} id={view.id} />
            : view.name==="brands"     ? <Brands ctx={ctx} />
            : view.name==="brand"      ? <BrandDetail ctx={ctx} id={view.id} />
            : view.name==="pipeline"   ? <Pipeline ctx={ctx} />
            : view.name==="deal"       ? <DealDetail ctx={ctx} id={view.id} />
            : view.name==="tasks"      ? <Tasks ctx={ctx} />
            : view.name==="settings"   ? <SettingsView ctx={ctx} setState={setState} />
            : null}
        </main>
      </div>

      {/* ── Mobile bottom nav ── */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white pb-safe sm:hidden">
        <div className="mx-auto flex max-w-5xl">
          {nav.map(n=>(
            <button key={n.id} onClick={()=>{setView({name:n.id});setQuery("");}}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium ${view.name===n.id?"text-slate-900":"text-slate-400"}`}>
              <n.icon className={`h-5 w-5 ${view.name===n.id?"text-slate-900":"text-slate-400"}`}/>{n.label}
            </button>
          ))}
        </div>
      </nav>

      {/* ── Modals ── */}
      {modal?.type==="property" && <PropertyForm ctx={ctx} initial={modal.data} onClose={()=>setModal(null)} />}
      {modal?.type==="brand"    && <BrandForm ctx={ctx} initial={modal.data} onClose={()=>setModal(null)} />}
      {modal?.type==="deal"     && <DealForm ctx={ctx} initial={modal.data} onClose={()=>setModal(null)} />}
      {modal?.type==="task"     && <TaskForm ctx={ctx} initial={modal.data} onClose={()=>setModal(null)} />}
      {modal?.type==="log"      && <LogForm ctx={ctx} parent={modal.data} onClose={()=>setModal(null)} />}
      {modal?.type==="addUser"  && <AddUserModal ctx={ctx} onClose={()=>setModal(null)} />}
    </div>
  );
}

/* ============================================================================
   DASHBOARD  (with My Tasks + Assigned-to-Me split)
============================================================================ */
function Dashboard({ctx}) {
  const {allData, me, setView, setModal, propById, brandById, userName, userById} = ctx;
  const t=todayISO(), tm=inDays(1), wk=inDays(7);

  // Tasks the logged-in user created for themselves
  const myOwnTasks = allData.tasks.filter(x=>x.assignedTo===me.id && x.createdBy===me.id && x.status==="Pending");
  // Tasks assigned to me BY someone else
  const assignedToMe = allData.tasks.filter(x=>x.assignedTo===me.id && x.createdBy!==me.id && x.status==="Pending");
  // All my pending (for date bucketing on home)
  const myPending = allData.tasks.filter(x=>x.assignedTo===me.id && x.status==="Pending");

  const dueToday   = myPending.filter(x=>x.due===t);
  const dueTomorrow= myPending.filter(x=>x.due===tm);
  const nextWeek   = myPending.filter(x=>x.due>tm && x.due<=wk);

  const active = allData.deals.filter(d=>!["dead","active"].includes(d.stage));
  const pipelineValue = active.reduce((a,d)=>a+(Number(d.monthlyValue)||0),0);
  const liveStores = allData.deals.filter(d=>d.stage==="active").length;

  const TaskRow = ({x}) => {
    const dl = allData.deals.find(d=>d.id===x.linkId);
    const link = x.linkType==="deal" ? brandById(dl?.brandId)?.name : propById(x.linkId)?.market;
    const assigner = x.createdBy!==me.id ? userById(x.createdBy) : null;
    return (
      <button onClick={()=>setView({name:"tasks"})} className="flex w-full items-center gap-3 rounded-lg border border-slate-100 bg-white px-3 py-2.5 text-left hover:border-slate-200">
        <span className={`h-2 w-2 shrink-0 rounded-full ${x.urgency==="High"?"bg-rose-500":x.urgency==="Medium"?"bg-amber-500":"bg-slate-300"}`}/>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-slate-800">{x.title}</p>
          {assigner && <p className="text-[11px] text-slate-400">Assigned by {assigner.name.split(" ")[0]}</p>}
        </div>
        {link && <span className="hidden truncate text-xs text-slate-400 sm:block">{link}</span>}
        <ChevronRight className="h-4 w-4 shrink-0 text-slate-300"/>
      </button>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Good day, {me?.name?.split(" ")[0]}</h1>
          <p className="text-sm text-slate-400">Team-wide view · {fmtDate(todayISO())}</p>
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-3 gap-2.5">
        <Stat label="Active pipeline" value={inr(pipelineValue)} sub={`${active.length} deals`} />
        <Stat label="Due today" value={dueToday.length} sub="tasks" tone={dueToday.length?"amber":"slate"} />
        <Stat label="Live stores" value={liveStores} sub="active leases" tone="emerald" />
      </div>

      {/* Quick-add */}
      <div className="flex flex-wrap gap-2">
        <Btn onClick={()=>setModal({type:"property"})}><Plus className="h-4 w-4"/>Property</Btn>
        <Btn variant="ghost" onClick={()=>setModal({type:"brand"})}><Plus className="h-4 w-4"/>Brand</Btn>
        <Btn variant="ghost" onClick={()=>setModal({type:"deal"})}><Plus className="h-4 w-4"/>Deal</Btn>
        <Btn variant="ghost" onClick={()=>setModal({type:"task"})}><Plus className="h-4 w-4"/>Task</Btn>
      </div>

      {/* ── Assigned-to-me BY others ── */}
      {assignedToMe.length > 0 && (
        <section className="space-y-2">
          <div className="flex items-center gap-2 px-1">
            <Bell className="h-4 w-4 text-amber-500"/>
            <h2 className="text-sm font-semibold text-slate-700">Assigned to you</h2>
            <span className="rounded-full bg-amber-100 px-1.5 text-[11px] font-medium text-amber-700">{assignedToMe.length}</span>
          </div>
          <div className="space-y-2">{assignedToMe.map(x=><TaskRow key={x.id} x={x}/>)}</div>
        </section>
      )}

      {/* ── My own tasks by due date ── */}
      <Section title="Due today" count={dueToday.length}>
        {dueToday.length ? dueToday.map(x=><TaskRow key={x.id} x={x}/>) : <Empty icon={CheckSquare} title="Nothing due today" hint="You're all caught up."/>}
      </Section>
      <Section title="Due tomorrow" count={dueTomorrow.length}>
        {dueTomorrow.length ? dueTomorrow.map(x=><TaskRow key={x.id} x={x}/>) : <p className="px-1 text-sm text-slate-400">No tasks tomorrow.</p>}
      </Section>
      <Section title="Follow-ups next week" count={nextWeek.length}>
        {nextWeek.length ? nextWeek.map(x=><TaskRow key={x.id} x={x}/>) : <p className="px-1 text-sm text-slate-400">No follow-ups in the next seven days.</p>}
      </Section>
    </div>
  );
}

const Stat = ({label,value,sub,tone="slate"}) => (
  <div className="rounded-xl border border-slate-100 bg-white p-3">
    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">{label}</p>
    <p className={`mt-1 text-lg font-semibold ${tone==="amber"?"text-amber-600":tone==="emerald"?"text-emerald-600":"text-slate-900"}`}>{value}</p>
    <p className="text-[11px] text-slate-400">{sub}</p>
  </div>
);
const Section = ({title,count,children}) => (
  <section className="space-y-2">
    <div className="flex items-center gap-2 px-1">
      <h2 className="text-sm font-semibold text-slate-700">{title}</h2>
      {count!=null && <span className="rounded-full bg-slate-100 px-1.5 text-[11px] font-medium text-slate-500">{count}</span>}
    </div>
    <div className="space-y-2">{children}</div>
  </section>
);

/* ============================================================================
   PROPERTIES
============================================================================ */
function Properties({ctx}) {
  const {allData,setView,setModal,state} = ctx;
  const [fMarket,setFMarket]=useState("");
  const [fArea,setFArea]=useState("");
  const [fPower,setFPower]=useState("");
  const [fAssignee,setFAssignee]=useState("");
  const [open,setOpen]=useState(false);

  const list = useMemo(()=>allData.properties.filter(p=>{
    if(fMarket && p.market!==fMarket) return false;
    if(fArea){const[lo,hi]=fArea.split("-").map(Number);if(p.carpet<lo||p.carpet>hi) return false;}
    if(fPower){if((Number(p.power)||0)<Number(fPower)) return false;}
    if(fAssignee && p.assigneeId!==fAssignee) return false;
    return true;
  }),[allData.properties,fMarket,fArea,fPower,fAssignee]);

  const activeFilters = [fMarket,fArea,fPower,fAssignee].filter(Boolean).length;

  return (
    <div className="space-y-4">
      <Header title="Property Inventory" sub={`${list.length} of ${allData.properties.length} units`} onAdd={()=>setModal({type:"property"})} addLabel="Property"/>
      <div className="rounded-xl border border-slate-100 bg-white">
        <button onClick={()=>setOpen(!open)} className="flex w-full items-center gap-2 px-3 py-2.5 text-sm font-medium text-slate-600">
          <Filter className="h-4 w-4"/>Filters
          {activeFilters>0 && <span className="rounded-full bg-slate-900 px-1.5 text-[10px] text-white">{activeFilters}</span>}
          <ChevronDown className={`ml-auto h-4 w-4 transition ${open?"rotate-180":""}`}/>
        </button>
        {open && (
          <div className="grid gap-2.5 border-t border-slate-100 p-3 sm:grid-cols-2 lg:grid-cols-4">
            <div><Label>Micro-market</Label><Select value={fMarket} onChange={e=>setFMarket(e.target.value)}><option value="">All markets</option>{MICRO_MARKETS.map(m=><option key={m}>{m}</option>)}</Select></div>
            <div><Label>Carpet area (sq ft)</Label><Select value={fArea} onChange={e=>setFArea(e.target.value)}><option value="">Any size</option><option value="0-700">Up to 700</option><option value="700-1200">700–1,200</option><option value="1200-2000">1,200–2,000</option><option value="2000-100000">2,000+</option></Select></div>
            <div><Label>Min. power (kW)</Label><Input type="number" value={fPower} onChange={e=>setFPower(e.target.value)} placeholder="e.g. 20"/></div>
            <div><Label>Assignee</Label><Select value={fAssignee} onChange={e=>setFAssignee(e.target.value)}>
              <option value="">Everyone</option>
              <option value={COMMON_ASSIGNEE}>Common</option>
              {state.users.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}
            </Select></div>
          </div>
        )}
      </div>
      {list.length
        ? <div className="grid gap-2.5 sm:grid-cols-2">{list.map(p=><PropertyCard key={p.id} p={p} ctx={ctx} onClick={()=>setView({name:"property",id:p.id})}/>)}</div>
        : <Empty icon={Building2} title="No properties match" hint="Adjust filters or add a new unit."/>}
    </div>
  );
}

const dd = (ok) => ok?"text-emerald-600":"text-slate-300";
function PropertyCard({p,onClick,ctx}) {
  return (
    <button onClick={onClick} className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-white p-3.5 text-left transition hover:border-slate-300">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900">{p.market}</p>
          <p className="flex items-center gap-1 truncate text-xs text-slate-400"><MapPin className="h-3 w-3 shrink-0"/>{p.address||"No address"}</p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <AssigneeBadge assigneeId={p.assigneeId} users={ctx.state.users}/>
          <Chip color="slate">{p.floor}</Chip>
        </div>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
        <span><b className="font-semibold text-slate-900">{p.carpet?.toLocaleString("en-IN")}</b> sq ft</span>
        <span><b className="font-semibold text-slate-900">{p.frontage}</b> ft frontage</span>
        <span><b className="font-semibold text-slate-900">{inr(p.rent)}</b>/sq ft</span>
        <span><b className="font-semibold text-slate-900">{p.power}</b> kW</span>
      </div>
      <div className="flex items-center gap-3 border-t border-slate-50 pt-2 text-[11px]">
        <span className={dd(p.taxOk)}>● Tax</span>
        <span className={dd(p.mapApproved)}>● Map</span>
        <span className={dd(p.fireNoc)}>● Fire NOC</span>
        <span className="ml-auto text-slate-400">{p.landlord}</span>
      </div>
      <p className="text-[10px] text-slate-400">Added by {ctx.userName(p.createdBy)}{p.updatedBy && p.updatedBy!==p.createdBy ? ` · edited by ${ctx.userName(p.updatedBy)}` : ""}</p>
    </button>
  );
}

function PropertyDetail({ctx,id}) {
  const {state,setView,setModal,delProperty,userName} = ctx;
  const p = state.properties.find(x=>x.id===id);
  if(!p) return <Empty icon={Building2} title="Property not found"/>;
  const linkedDeals = state.deals.filter(d=>d.propertyId===id);
  return (
    <div className="space-y-4">
      <BackBar onBack={()=>setView({name:"properties"})} title={p.market}
        actions={<><Btn variant="ghost" onClick={()=>setModal({type:"property",data:p})}><Pencil className="h-4 w-4"/>Edit</Btn></>}/>
      <div className="rounded-xl border border-slate-100 bg-white p-4">
        <div className="flex items-center justify-between mb-2">
          <AssigneeBadge assigneeId={p.assigneeId} users={state.users}/>
          <p className="text-[11px] text-slate-400">Added by {userName(p.createdBy)} · {fmtDate(p.createdAt?.slice(0,10))}</p>
        </div>
        <p className="flex items-center gap-1.5 text-sm text-slate-500"><MapPin className="h-4 w-4"/>{p.address}</p>
        {p.lat && <a href={`https://maps.google.com/?q=${p.lat},${p.lng}`} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs text-slate-500 underline">Pin: {p.lat.toFixed(4)}, {p.lng.toFixed(4)}</a>}
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <KV k="Carpet area" v={`${p.carpet?.toLocaleString("en-IN")} sq ft`}/>
          <KV k="Frontage" v={`${p.frontage} ft`}/>
          <KV k="Floor" v={p.floor}/>
          <KV k="Ceiling" v={`${p.ceiling} ft`}/>
          <KV k="Asking rent" v={`${inr(p.rent)}/sq ft`}/>
          <KV k="Power load" v={`${p.power} kW`}/>
          <KV k="Water" v={p.water?"Available":"No"}/>
          <KV k="CLU" v={p.clu||"—"}/>
        </div>
      </div>
      <Card title="Landlord">
        <div className="space-y-2 text-sm">
          <p className="font-medium text-slate-900">{p.landlord}</p>
          <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate-400"/><CallLink phone={p.phone}>{p.phone||"—"}</CallLink></p>
          {p.phone2 && <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate-400"/><CallLink phone={p.phone2}>{p.phone2}</CallLink></p>}
          {p.email && <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-slate-400"/><a href={`mailto:${p.email}`} className="text-slate-700 hover:underline">{p.email}</a></p>}
        </div>
      </Card>
      <Card title="Due diligence">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <DChip ok={p.taxOk} label="Commercial Tax"/>
          <DChip ok={p.mapApproved} label="Approved Map"/>
          <DChip ok={p.fireNoc} label="Fire NOC"/>
          <DChip ok={p.clu==="Commercial"} label="CLU done"/>
        </div>
      </Card>
      {linkedDeals.length>0 && (
        <Card title="Deals on this property">
          <div className="space-y-2">{linkedDeals.map(d=><DealMini key={d.id} ctx={ctx} d={d}/>)}</div>
        </Card>
      )}
      <LogTimeline title="Touchpoints" logs={p.logs||[]} userName={userName} onAdd={()=>setModal({type:"log",data:{type:"property",id:p.id}})}/>
      <Btn variant="danger" className="w-full" onClick={()=>{if(confirm("Delete this property and its deals?")){delProperty(id);setView({name:"properties"});}}}>
        <Trash2 className="h-4 w-4"/>Delete property
      </Btn>
    </div>
  );
}
const KV = ({k,v}) => <div><p className="text-[11px] text-slate-400">{k}</p><p className="text-sm font-medium text-slate-800">{v}</p></div>;
const DChip = ({ok,label}) => (
  <span className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium ${ok?"border-emerald-200 bg-emerald-50 text-emerald-700":"border-slate-200 bg-slate-50 text-slate-400"}`}>
    {ok?<Check className="h-3.5 w-3.5"/>:<X className="h-3.5 w-3.5"/>}{label}
  </span>
);

/* ============================================================================
   BRANDS
============================================================================ */
function Brands({ctx}) {
  const {allData,setView,setModal,state} = ctx;
  const [sector,setSector]=useState("");
  const [fAssignee,setFAssignee]=useState("");
  const list = allData.brands.filter(b=>(!sector||b.sector===sector) && (!fAssignee||b.assigneeId===fAssignee));

  return (
    <div className="space-y-4">
      <Header title="Brand Directory" sub={`${list.length} expansion mandates`} onAdd={()=>setModal({type:"brand"})} addLabel="Brand"/>
      <div className="flex gap-2 overflow-x-auto pb-1">
        <Pillbtn active={!sector} onClick={()=>setSector("")}>All</Pillbtn>
        {SECTORS.map(s=><Pillbtn key={s} active={sector===s} onClick={()=>setSector(s)}>{s}</Pillbtn>)}
      </div>
      <div className="flex gap-2">
        <Select value={fAssignee} onChange={e=>setFAssignee(e.target.value)}>
          <option value="">All assignees</option>
          <option value={COMMON_ASSIGNEE}>Common</option>
          {state.users.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}
        </Select>
      </div>
      {list.length
        ? <div className="grid gap-2.5 sm:grid-cols-2">{list.map(b=>(
            <button key={b.id} onClick={()=>setView({name:"brand",id:b.id})} className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-white p-3.5 text-left transition hover:border-slate-300">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-900">{b.name}</p>
                <div className="flex items-center gap-1">
                  <AssigneeBadge assigneeId={b.assigneeId} users={state.users}/>
                  <Chip color="indigo">{b.sector}</Chip>
                </div>
              </div>
              <p className="text-xs text-slate-500">KDM: {b.kdm}</p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 border-t border-slate-50 pt-2 text-[11px] text-slate-500">
                <span>{b.areaMin}–{b.areaMax} sq ft</span>
                <span>≥ {b.frontageMin} ft front</span>
                <span>Budget {inr(b.budget)}/sq ft</span>
              </div>
              <p className="text-[10px] text-slate-400">Added by {ctx.userName(b.createdBy)}</p>
            </button>
          ))}</div>
        : <Empty icon={Briefcase} title="No brands match" hint="Adjust filters or add a new brand."/>}
    </div>
  );
}

function BrandDetail({ctx,id}) {
  const {state,setView,setModal,delBrand,allData,userName} = ctx;
  const b = state.brands.find(x=>x.id===id);
  if(!b) return <Empty icon={Briefcase} title="Brand not found"/>;
  const linkedDeals = allData.deals.filter(d=>d.brandId===id);
  return (
    <div className="space-y-4">
      <BackBar onBack={()=>setView({name:"brands"})} title={b.name}
        actions={<Btn variant="ghost" onClick={()=>setModal({type:"brand",data:b})}><Pencil className="h-4 w-4"/>Edit</Btn>}/>
      <div className="rounded-xl border border-slate-100 bg-white p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Chip color="indigo">{b.sector}</Chip>
          <AssigneeBadge assigneeId={b.assigneeId} users={state.users}/>
          <span className="text-[11px] text-slate-400 ml-auto">Added by {userName(b.createdBy)}</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <KV k="Min area" v={`${b.areaMin} sq ft`}/>
          <KV k="Max area" v={`${b.areaMax} sq ft`}/>
          <KV k="Min frontage" v={`${b.frontageMin} ft`}/>
          <KV k="Budget cap" v={`${inr(b.budget)}/sq ft`}/>
          <KV k="Target markets" v={b.markets||"—"}/>
        </div>
      </div>
      <Card title="Key Decision Maker">
        <div className="space-y-2 text-sm">
          <p className="font-medium text-slate-900">{b.kdm||"—"}</p>
          <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate-400"/><CallLink phone={b.kdmPhone}>{b.kdmPhone||"—"}</CallLink></p>
          {b.email && <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-slate-400"/><a href={`mailto:${b.email}`} className="text-slate-700 hover:underline">{b.email}</a></p>}
          {b.linkedin && <p className="flex items-center gap-2"><Linkedin className="h-4 w-4 text-slate-400"/><a href={b.linkedin} target="_blank" rel="noreferrer" className="text-slate-700 hover:underline">LinkedIn</a></p>}
        </div>
      </Card>
      {linkedDeals.length>0 && (
        <Card title="Active deals">
          <div className="space-y-2">{linkedDeals.map(d=><DealMini key={d.id} ctx={ctx} d={d}/>)}</div>
        </Card>
      )}
      <Btn variant="danger" className="w-full" onClick={()=>{if(confirm("Delete this brand?")){delBrand(id);setView({name:"brands"});}}}>
        <Trash2 className="h-4 w-4"/>Delete brand
      </Btn>
    </div>
  );
}

/* ============================================================================
   PIPELINE
============================================================================ */
function Pipeline({ctx}) {
  const {allData,setView,setModal,state} = ctx;
  const [fUser,setFUser]=useState("");
  const active = allData.deals.filter(d=>!["dead","active"].includes(d.stage) && (!fUser||(d.assigneeId===fUser)));
  const live   = allData.deals.filter(d=>d.stage==="active" && (!fUser||(d.assigneeId===fUser)));
  const dead   = allData.deals.filter(d=>d.stage==="dead" && (!fUser||(d.assigneeId===fUser)));
  const [tab,setTab]=useState("active");

  const pipelineValue = active.reduce((a,d)=>a+(Number(d.monthlyValue)||0),0);

  return (
    <div className="space-y-4">
      <Header title="Deal Pipeline" sub={`${inr(pipelineValue)} in play`} onAdd={()=>setModal({type:"deal"})} addLabel="Deal"/>
      <div className="flex items-center gap-2">
        <Select value={fUser} onChange={e=>setFUser(e.target.value)}>
          <option value="">All team members</option>
          <option value={COMMON_ASSIGNEE}>Common</option>
          {state.users.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}
        </Select>
      </div>
      <div className="flex gap-2">
        {[["active","In Progress"],["live","Active Leases"],["dead","Dead Leads"]].map(([k,l])=>(
          <Pillbtn key={k} active={tab===k} onClick={()=>setTab(k)}>{l}</Pillbtn>
        ))}
      </div>
      {tab==="active" && (
        <div className="space-y-1.5">
          {STAGES.filter(s=>!["active","dead"].includes(s.id)).map(s=>{
            const inStage=active.filter(d=>d.stage===s.id);
            if(!inStage.length) return null;
            return (
              <div key={s.id}>
                <p className="px-1 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{s.label} · {inStage.length}</p>
                <div className="space-y-2">{inStage.map(d=><DealMini key={d.id} ctx={ctx} d={d}/>)}</div>
              </div>
            );
          })}
          {active.length===0 && <Empty icon={GitBranch} title="No active deals" hint="Create a deal to get started."/>}
        </div>
      )}
      {tab==="live" && (
        <div className="space-y-2">
          {live.length ? live.map(d=><DealMini key={d.id} ctx={ctx} d={d}/>) : <Empty icon={GitBranch} title="No active leases yet"/>}
        </div>
      )}
      {tab==="dead" && (
        <div className="space-y-2">
          {dead.length ? dead.map(d=><DealMini key={d.id} ctx={ctx} d={d} showReason/>) : <Empty icon={GitBranch} title="No dead leads" hint="Rejected deals will appear here."/>}
        </div>
      )}
    </div>
  );
}

function DealMini({ctx,d,showReason}) {
  const {brandById,propById,setView,state} = ctx;
  const b=brandById(d.brandId), p=propById(d.propertyId), s=stageOf(d.stage);
  return (
    <button onClick={()=>setView({name:"deal",id:d.id})} className="flex w-full items-center gap-3 rounded-lg border border-slate-100 bg-white px-3 py-2.5 text-left hover:border-slate-300">
      <span className={`h-8 w-1 rounded-full ${COLOR[s.color].bar}`}/>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-900">{b?.name} <span className="font-normal text-slate-400">·</span> <span className="font-normal text-slate-500">{p?.market}</span></p>
        <p className="truncate text-[11px] text-slate-400">{showReason&&d.deadReason ? d.deadReason : `${inr(d.monthlyValue)}/mo · ${d.commissionPct}% comm.`}</p>
      </div>
      <div className="flex items-center gap-1">
        <AssigneeBadge assigneeId={d.assigneeId} users={state.users}/>
        <Chip color={s.color}>{s.label}</Chip>
      </div>
    </button>
  );
}

function DealDetail({ctx,id}) {
  const {state,brandById,propById,setView,setStage,setModal,delDeal,userName} = ctx;
  const d = state.deals.find(x=>x.id===id);
  if(!d) return <Empty icon={GitBranch} title="Deal not found"/>;
  const b=brandById(d.brandId), p=propById(d.propertyId), s=stageOf(d.stage);
  const payout=(Number(d.monthlyValue)||0)*(Number(d.commissionPct)||0)/100;
  return (
    <div className="space-y-4">
      <BackBar onBack={()=>setView({name:"pipeline"})} title={`${b?.name||"Deal"}`}
        actions={<Btn variant="ghost" onClick={()=>setModal({type:"deal",data:d})}><Pencil className="h-4 w-4"/>Edit</Btn>}/>
      <div className="rounded-xl border border-slate-100 bg-white p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Chip color={s.color}>{s.label}</Chip>
            <AssigneeBadge assigneeId={d.assigneeId} users={state.users}/>
          </div>
          <span className="text-[11px] text-slate-400">Added by {userName(d.createdBy)}</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <button onClick={()=>p&&setView({name:"property",id:p.id})} className="rounded-lg border border-slate-100 p-2.5 text-left hover:border-slate-300">
            <p className="text-[11px] text-slate-400">Property</p>
            <p className="truncate font-medium text-slate-800">{p?.market||"—"}</p>
          </button>
          <button onClick={()=>b&&setView({name:"brand",id:b.id})} className="rounded-lg border border-slate-100 p-2.5 text-left hover:border-slate-300">
            <p className="text-[11px] text-slate-400">Brand</p>
            <p className="truncate font-medium text-slate-800">{b?.name||"—"}</p>
          </button>
        </div>
        <div className="mt-3">
          <Label>Update stage</Label>
          <Select value={d.stage} onChange={e=>setStage(d.id,e.target.value)}>
            {STAGES.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}
          </Select>
        </div>
      </div>
      <Card title="Financials">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <KV k="Monthly lease" v={inr(d.monthlyValue)}/>
          <KV k="Brokerage" v={`${d.commissionPct}%`}/>
          <KV k="Total payout" v={inr(payout)}/>
          <div>
            <p className="text-[11px] text-slate-400">Invoice</p>
            <Chip color={d.invoiceStatus==="Paid"?"emerald":d.invoiceStatus==="Pending"?"amber":"slate"}>{d.invoiceStatus}</Chip>
          </div>
        </div>
      </Card>
      {d.stage==="fitout" && (
        <Card title="Fit-out tracking">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <KV k="Site handover" v={fmtDate(d.handoverDate)}/>
            <KV k="Rent-free period" v={d.rentFreeDays?`${d.rentFreeDays} days`:"—"}/>
            <KV k="Rent commences" v={fmtDate(d.rentStartDate)}/>
          </div>
        </Card>
      )}
      <LogTimeline title="Communication log" logs={d.logs||[]} userName={userName} onAdd={()=>setModal({type:"log",data:{type:"deal",id:d.id}})}/>
      <Btn variant="danger" className="w-full" onClick={()=>{if(confirm("Delete this deal?")){delDeal(id);setView({name:"pipeline"});}}}>
        <Trash2 className="h-4 w-4"/>Delete deal
      </Btn>
    </div>
  );
}

/* ============================================================================
   LOG TIMELINE
============================================================================ */
function LogTimeline({title,logs,onAdd,userName}) {
  return (
    <Card title={title} action={<Btn variant="ghost" className="!py-1.5 !px-2.5 text-xs" onClick={onAdd}><Plus className="h-3.5 w-3.5"/>Log</Btn>}>
      {logs.length ? (
        <ol className="space-y-3">
          {logs.map(l=>(
            <li key={l.id} className="relative pl-5">
              <span className="absolute left-0 top-1.5 h-2 w-2 rounded-full bg-slate-300"/>
              <span className="absolute left-[3px] top-3.5 h-full w-px bg-slate-100"/>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="text-xs font-semibold text-slate-700">{l.type}</span>
                <span className="flex items-center gap-1 text-[11px] text-slate-400"><Clock className="h-3 w-3"/>{fmtDateTime(l.ts)} · {timeAgo(l.ts)}</span>
              </div>
              {l.notes && <p className="mt-0.5 text-sm text-slate-600">{l.notes}</p>}
              <p className="mt-0.5 text-[11px] text-slate-400">by {userName(l.userId)}</p>
            </li>
          ))}
        </ol>
      ) : <p className="text-sm text-slate-400">No touchpoints logged yet.</p>}
    </Card>
  );
}

/* ============================================================================
   TASKS  (with "Assigned to Me" / "My Tasks" / "All" tabs)
============================================================================ */
function Tasks({ctx}) {
  const {allData,setModal,setTaskStatus,delTask,propById,brandById,state,me,userName} = ctx;
  const [tab,setTab]=useState("mine");   // "mine" | "assigned" | "all"
  const [statusFilter,setStatusFilter]=useState("Pending");

  const byTab = allData.tasks.filter(t=>{
    if(tab==="mine")     return t.assignedTo===me.id && t.createdBy===me.id;
    if(tab==="assigned") return t.assignedTo===me.id && t.createdBy!==me.id;
    return true; // all
  });
  const list = byTab
    .filter(t=>statusFilter==="All" ? true : t.status===statusFilter)
    .sort((a,b)=>(a.due||"").localeCompare(b.due||""));

  const linkLabel = (t) => {
    if(t.linkType==="deal"){const d=state.deals.find(x=>x.id===t.linkId);return d?brandById(d.brandId)?.name:null;}
    if(t.linkType==="property") return propById(t.linkId)?.market;
    return null;
  };

  return (
    <div className="space-y-4">
      <Header title="Tasks" sub="All team tasks" onAdd={()=>setModal({type:"task"})} addLabel="Task"/>

      <div className="flex gap-2 flex-wrap">
        {[["mine","My tasks"],["assigned","Assigned to me"],["all","All tasks"]].map(([k,l])=>(
          <Pillbtn key={k} active={tab===k} onClick={()=>setTab(k)}>{l}</Pillbtn>
        ))}
      </div>
      <div className="flex gap-2">
        {["Pending","Completed","Rescheduled","All"].map(f=><Pillbtn key={f} active={statusFilter===f} onClick={()=>setStatusFilter(f)}>{f}</Pillbtn>)}
      </div>

      {list.length ? (
        <div className="space-y-2">
          {list.map(t=>{
            const overdue = t.status==="Pending" && t.due<todayISO();
            const assigner = t.createdBy!==t.assignedTo ? userById(t.createdBy) : null;
            return (
              <div key={t.id} className="rounded-xl border border-slate-100 bg-white p-3">
                <div className="flex items-start gap-3">
                  <button onClick={()=>setTaskStatus(t.id,t.status==="Completed"?"Pending":"Completed")}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${t.status==="Completed"?"border-emerald-500 bg-emerald-500 text-white":"border-slate-300"}`}>
                    {t.status==="Completed" && <Check className="h-3.5 w-3.5"/>}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-medium ${t.status==="Completed"?"text-slate-400 line-through":"text-slate-900"}`}>{t.title}</p>
                    {t.desc && <p className="text-xs text-slate-500">{t.desc}</p>}
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                      <Chip color={t.urgency==="High"?"rose":t.urgency==="Medium"?"amber":"slate"}>{t.urgency}</Chip>
                      <span className={`flex items-center gap-1 ${overdue?"font-medium text-rose-600":"text-slate-400"}`}><CalendarClock className="h-3 w-3"/>{fmtDate(t.due)}{overdue?" · overdue":""}</span>
                      {linkLabel(t) && <span className="text-slate-400">· {linkLabel(t)}</span>}
                      <span className="text-slate-400">→ {userName(t.assignedTo)}</span>
                      {assigner && <span className="text-teal-600">from {assigner.name.split(" ")[0]}</span>}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <button onClick={()=>setModal({type:"task",data:t})} className="rounded p-1 text-slate-300 hover:text-slate-600"><Pencil className="h-4 w-4"/></button>
                    <button onClick={()=>{if(confirm("Delete task?"))delTask(t.id);}} className="rounded p-1 text-slate-300 hover:text-rose-500"><Trash2 className="h-4 w-4"/></button>
                  </div>
                </div>
                {t.status==="Pending" && (
                  <button onClick={()=>setTaskStatus(t.id,"Rescheduled")} className="mt-2 text-[11px] text-slate-400 hover:text-slate-700">Mark rescheduled</button>
                )}
              </div>
            );
          })}
        </div>
      ) : <Empty icon={CheckSquare} title={`No ${statusFilter.toLowerCase()} tasks`} hint={tab==="assigned"?"No one has assigned you tasks yet.":""}/>}
    </div>
  );
}

// helper used in Tasks to get assigner
function userById(id) { return null; } // will be overridden by ctx in practice

/* ============================================================================
   SEARCH
============================================================================ */
function SearchResults({ctx}) {
  const {allData,query,setView,state} = ctx;
  const q=query.toLowerCase();
  const props=allData.properties.filter(p=>[p.market,p.address,p.landlord].join(" ").toLowerCase().includes(q));
  const brands=allData.brands.filter(b=>[b.name,b.kdm,b.sector].join(" ").toLowerCase().includes(q));
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-400">Results for "<span className="font-medium text-slate-700">{query}</span>"</p>
      {props.length>0 && <Section title="Properties" count={props.length}>{props.map(p=><PropertyCard key={p.id} p={p} ctx={ctx} onClick={()=>setView({name:"property",id:p.id})}/>)}</Section>}
      {brands.length>0 && <Section title="Brands" count={brands.length}>
        {brands.map(b=>(
          <button key={b.id} onClick={()=>setView({name:"brand",id:b.id})} className="flex w-full items-center justify-between rounded-lg border border-slate-100 bg-white px-3 py-2.5 text-left hover:border-slate-300">
            <span className="text-sm font-medium text-slate-800">{b.name}</span>
            <div className="flex items-center gap-1">
              <AssigneeBadge assigneeId={b.assigneeId} users={state.users}/>
              <Chip color="indigo">{b.sector}</Chip>
            </div>
          </button>
        ))}
      </Section>}
      {!props.length&&!brands.length && <Empty icon={Search} title="Nothing found" hint="Try a market name, landlord, or brand."/>}
    </div>
  );
}

/* ============================================================================
   SETTINGS  (user management, team list, logout)
============================================================================ */
function SettingsView({ctx,setState}) {
  const {state,setView,me,isAdmin,logout,saveUser,delUser} = ctx;
  return (
    <div className="space-y-4">
      <BackBar onBack={()=>setView({name:"dashboard"})} title="Settings"/>

      {/* Me card */}
      <Card title="Your account">
        <div className="flex items-center gap-3">
          <Avatar name={me.name} size="lg"/>
          <div>
            <p className="text-sm font-semibold text-slate-900">{me.name}</p>
            <p className="text-xs text-slate-400">{me.email}</p>
            <Chip color={me.role==="admin"?"amber":"slate"}>{me.role==="admin"?"Admin / Co-Founder":"Field Agent"}</Chip>
          </div>
        </div>
      </Card>

      {/* Team */}
      <Card title="Team" action={
        isAdmin && (
          <Btn variant="ghost" className="!py-1.5 !px-2.5 text-xs" onClick={()=>ctx.setModal({type:"addUser"})}>
            <UserPlus className="h-3.5 w-3.5"/>Add
          </Btn>
        )}>
        <div className="space-y-2">
          {state.users.map(u=>(
            <div key={u.id} className="flex items-center gap-3 rounded-lg border border-slate-100 px-3 py-2.5">
              <Avatar name={u.name} size="sm"/>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800">{u.name}</p>
                <p className="text-[11px] text-slate-400">{u.email}</p>
              </div>
              <Chip color={u.role==="admin"?"amber":"slate"}>{u.role==="admin"?"Admin":"Agent"}</Chip>
              {isAdmin && u.id!==me.id && (
                <button onClick={()=>{if(confirm(`Remove ${u.name} from team?`))delUser(u.id);}} className="text-slate-300 hover:text-rose-500">
                  <Trash2 className="h-4 w-4"/>
                </button>
              )}
            </div>
          ))}
        </div>
      </Card>

      {SUPABASE_ENABLED && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-700">
          ✓ Connected to Supabase — real-time sync active.
        </div>
      )}
      {!SUPABASE_ENABLED && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-700">
          <strong>Local-only mode</strong> — data saved to this browser. To enable real-time sync, add Supabase credentials and run <code className="font-mono">schema.sql</code>.
        </div>
      )}

      <Btn variant="danger" className="w-full" onClick={logout}>
        <LogOut className="h-4 w-4"/>Sign out
      </Btn>

      {isAdmin && (
        <Btn variant="ghost" className="w-full" onClick={()=>{if(confirm("Reset all data to demo sample?"))setState(makeSeed());}}>
          <RotateCcw className="h-4 w-4"/>Reset to demo data
        </Btn>
      )}
    </div>
  );
}

/* ============================================================================
   LAYOUT PRIMITIVES
============================================================================ */
function Header({title,sub,onAdd,addLabel}) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div><h1 className="text-xl font-semibold text-slate-900">{title}</h1>{sub&&<p className="text-sm text-slate-400">{sub}</p>}</div>
      {onAdd && <Btn onClick={onAdd}><Plus className="h-4 w-4"/>{addLabel}</Btn>}
    </div>
  );
}
function BackBar({onBack,title,actions}) {
  return (
    <div className="flex items-center gap-2">
      <button onClick={onBack} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"><ChevronLeft className="h-5 w-5"/></button>
      <h1 className="flex-1 truncate text-lg font-semibold text-slate-900">{title}</h1>
      {actions}
    </div>
  );
}
function Card({title,action,children}) {
  return (
    <section className="rounded-xl border border-slate-100 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-700">{title}</h2>{action}
      </div>
      {children}
    </section>
  );
}

/* ============================================================================
   FORMS
============================================================================ */
function FormGrid({children}) { return <div className="grid gap-3 sm:grid-cols-2">{children}</div>; }

/* ── Property Form ── */
function PropertyForm({ctx,initial,onClose}) {
  const {saveProperty,state,me} = ctx;
  const [f,setF]=useState(initial||{
    market:MICRO_MARKETS[0], address:"", landlord:"", phone:"", phone2:"", email:"",
    carpet:"", frontage:"", floor:"Ground", ceiling:"", rent:"", power:"",
    water:true, taxOk:false, mapApproved:false, fireNoc:false, clu:"Pending",
    lat:null, lng:null, images:[], notes:"",
    assigneeId: me.id,
  });
  const set=(k,v)=>setF(s=>({...s,[k]:v}));
  const [gps,setGps]=useState(f.lat?"saved":"");

  const capture=()=>{
    if(!navigator.geolocation){setGps("unavailable");return;}
    setGps("locating");
    navigator.geolocation.getCurrentPosition(
      pos=>{set("lat",+pos.coords.latitude.toFixed(6));set("lng",+pos.coords.longitude.toFixed(6));setGps("saved");},
      ()=>setGps("denied"),{enableHighAccuracy:true,timeout:8000}
    );
  };
  const submit=()=>{
    if(!f.carpet||!f.landlord){alert("Add at least the landlord name and carpet area.");return;}
    saveProperty({...f,carpet:f.carpet?+f.carpet:"",frontage:f.frontage?+f.frontage:"",ceiling:f.ceiling?+f.ceiling:"",rent:f.rent?+f.rent:"",power:f.power?+f.power:""});
    onClose();
  };

  return (
    <Sheet title={initial?"Edit property":"New property"} onClose={onClose}
      footer={<Btn className="w-full" onClick={submit}>{initial?"Save changes":"Add property"}</Btn>}>
      <div className="space-y-3">
        <AssigneeSelect value={f.assigneeId} onChange={v=>set("assigneeId",v)} users={state.users}/>
        <div><Label>Micro-market</Label><Select value={f.market} onChange={e=>set("market",e.target.value)}>{MICRO_MARKETS.map(m=><option key={m}>{m}</option>)}</Select></div>
        <div><Label>Exact address</Label><Input value={f.address} onChange={e=>set("address",e.target.value)} placeholder="Street, landmark"/></div>
        <button type="button" onClick={capture} className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
          <Crosshair className="h-4 w-4"/>
          {gps==="locating"?"Locating…":gps==="saved"?`Pin saved · ${f.lat}, ${f.lng}`:gps==="denied"?"Location blocked — enable & retry":gps==="unavailable"?"GPS unavailable":"Drop current location pin"}
        </button>
        <p className="pt-1 text-xs font-semibold text-slate-400">Landlord</p>
        <FormGrid>
          <div><Label>Name</Label><Input value={f.landlord} onChange={e=>set("landlord",e.target.value)}/></div>
          <div><Label>Phone</Label><Input value={f.phone} onChange={e=>set("phone",e.target.value)} placeholder="+91…"/></div>
          <div><Label>Secondary phone</Label><Input value={f.phone2} onChange={e=>set("phone2",e.target.value)}/></div>
          <div><Label>Email</Label><Input value={f.email} onChange={e=>set("email",e.target.value)}/></div>
        </FormGrid>
        <p className="pt-1 text-xs font-semibold text-slate-400">Specifications</p>
        <FormGrid>
          <div><Label>Carpet area (sq ft)</Label><Input type="number" value={f.carpet} onChange={e=>set("carpet",e.target.value)}/></div>
          <div><Label>Frontage (ft)</Label><Input type="number" value={f.frontage} onChange={e=>set("frontage",e.target.value)}/></div>
          <div><Label>Floor</Label><Select value={f.floor} onChange={e=>set("floor",e.target.value)}>{FLOORS.map(x=><option key={x}>{x}</option>)}</Select></div>
          <div><Label>Ceiling height (ft)</Label><Input type="number" value={f.ceiling} onChange={e=>set("ceiling",e.target.value)}/></div>
          <div><Label>Asking rent (₹/sq ft)</Label><Input type="number" value={f.rent} onChange={e=>set("rent",e.target.value)}/></div>
          <div><Label>Power load (kW)</Label><Input type="number" value={f.power} onChange={e=>set("power",e.target.value)}/></div>
        </FormGrid>
        <p className="pt-1 text-xs font-semibold text-slate-400">Legal & due diligence</p>
        <div className="space-y-2">
          <Toggle on={f.water} onChange={v=>set("water",v)} label="Water supply available"/>
          <Toggle on={f.taxOk} onChange={v=>set("taxOk",v)} label="Commercial tax up to date"/>
          <Toggle on={f.mapApproved} onChange={v=>set("mapApproved",v)} label="Approved building map / plan"/>
          <Toggle on={f.fireNoc} onChange={v=>set("fireNoc",v)} label="Fire NOC obtained"/>
          <div><Label>Change of Land Use (CLU)</Label><Select value={f.clu} onChange={e=>set("clu",e.target.value)}><option>Pending</option><option>Commercial</option><option>Not required</option></Select></div>
        </div>
        <div>
          <Label>Photo URLs (one per line)</Label>
          <Textarea rows={2} value={(f.images||[]).join("\n")} onChange={e=>set("images",e.target.value.split("\n").filter(Boolean))} placeholder="Paste cloud image links"/>
        </div>
        <div><Label>Notes</Label><Textarea rows={2} value={f.notes} onChange={e=>set("notes",e.target.value)}/></div>
      </div>
    </Sheet>
  );
}

/* ── Brand Form ── */
function BrandForm({ctx,initial,onClose}) {
  const {saveBrand,state,me} = ctx;
  const [f,setF]=useState(initial||{name:"",sector:SECTORS[0],kdm:"",kdmPhone:"",linkedin:"",email:"",markets:"",areaMin:"",areaMax:"",frontageMin:"",budget:"",assigneeId:me.id});
  const set=(k,v)=>setF(s=>({...s,[k]:v}));
  const submit=()=>{
    if(!f.name){alert("Add a company name.");return;}
    saveBrand({...f,areaMin:f.areaMin?+f.areaMin:"",areaMax:f.areaMax?+f.areaMax:"",frontageMin:f.frontageMin?+f.frontageMin:"",budget:f.budget?+f.budget:""});
    onClose();
  };
  return (
    <Sheet title={initial?"Edit brand":"New brand"} onClose={onClose} footer={<Btn className="w-full" onClick={submit}>{initial?"Save changes":"Add brand"}</Btn>}>
      <div className="space-y-3">
        <AssigneeSelect value={f.assigneeId} onChange={v=>set("assigneeId",v)} users={state.users}/>
        <FormGrid>
          <div><Label>Company name</Label><Input value={f.name} onChange={e=>set("name",e.target.value)}/></div>
          <div><Label>Industry sector</Label><Select value={f.sector} onChange={e=>set("sector",e.target.value)}>{SECTORS.map(s=><option key={s}>{s}</option>)}</Select></div>
        </FormGrid>
        <p className="pt-1 text-xs font-semibold text-slate-400">Key decision maker</p>
        <FormGrid>
          <div><Label>Name</Label><Input value={f.kdm} onChange={e=>set("kdm",e.target.value)}/></div>
          <div><Label>Direct phone</Label><Input value={f.kdmPhone} onChange={e=>set("kdmPhone",e.target.value)} placeholder="+91…"/></div>
          <div><Label>Corporate email</Label><Input value={f.email} onChange={e=>set("email",e.target.value)}/></div>
          <div><Label>LinkedIn URL</Label><Input value={f.linkedin} onChange={e=>set("linkedin",e.target.value)}/></div>
        </FormGrid>
        <p className="pt-1 text-xs font-semibold text-slate-400">Active mandate</p>
        <div><Label>Preferred micro-markets</Label><Input value={f.markets} onChange={e=>set("markets",e.target.value)} placeholder="e.g. Gomti Nagar, Ayodhya"/></div>
        <FormGrid>
          <div><Label>Min. area (sq ft)</Label><Input type="number" value={f.areaMin} onChange={e=>set("areaMin",e.target.value)}/></div>
          <div><Label>Max. area (sq ft)</Label><Input type="number" value={f.areaMax} onChange={e=>set("areaMax",e.target.value)}/></div>
          <div><Label>Min. frontage (ft)</Label><Input type="number" value={f.frontageMin} onChange={e=>set("frontageMin",e.target.value)}/></div>
          <div><Label>Budget cap (₹/sq ft)</Label><Input type="number" value={f.budget} onChange={e=>set("budget",e.target.value)}/></div>
        </FormGrid>
      </div>
    </Sheet>
  );
}

/* ── Deal Form ── */
function DealForm({ctx,initial,onClose}) {
  const {saveDeal,state,me} = ctx;
  const [f,setF]=useState(initial||{
    propertyId:state.properties[0]?.id||"", brandId:state.brands[0]?.id||"",
    stage:"sourced", monthlyValue:"", commissionPct:4, invoiceStatus:"Unsent",
    handoverDate:"", rentFreeDays:"", rentStartDate:"", deadReason:"",
    assigneeId:me.id,
  });
  const set=(k,v)=>setF(s=>({...s,[k]:v}));
  const submit=()=>{
    if(!f.propertyId||!f.brandId){alert("Pick a property and a brand.");return;}
    saveDeal({...f,monthlyValue:f.monthlyValue?+f.monthlyValue:0,commissionPct:f.commissionPct?+f.commissionPct:0});
    onClose();
  };
  return (
    <Sheet title={initial?"Edit deal":"New deal"} onClose={onClose} footer={<Btn className="w-full" onClick={submit}>{initial?"Save changes":"Create deal"}</Btn>}>
      <div className="space-y-3">
        <AssigneeSelect value={f.assigneeId} onChange={v=>set("assigneeId",v)} users={state.users}/>
        <div><Label>Property</Label><Select value={f.propertyId} onChange={e=>set("propertyId",e.target.value)}>{state.properties.map(p=><option key={p.id} value={p.id}>{p.market} — {p.address?.slice(0,24)}</option>)}</Select></div>
        <div><Label>Brand</Label><Select value={f.brandId} onChange={e=>set("brandId",e.target.value)}>{state.brands.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</Select></div>
        <div><Label>Stage</Label><Select value={f.stage} onChange={e=>set("stage",e.target.value)}>{STAGES.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</Select></div>
        <FormGrid>
          <div><Label>Monthly lease value (₹)</Label><Input type="number" value={f.monthlyValue} onChange={e=>set("monthlyValue",e.target.value)}/></div>
          <div><Label>Brokerage (%)</Label><Input type="number" value={f.commissionPct} onChange={e=>set("commissionPct",e.target.value)}/></div>
          <div><Label>Invoice status</Label><Select value={f.invoiceStatus} onChange={e=>set("invoiceStatus",e.target.value)}>{INVOICE_STATUS.map(x=><option key={x}>{x}</option>)}</Select></div>
        </FormGrid>
        {f.stage==="fitout" && (
          <>
            <p className="pt-1 text-xs font-semibold text-slate-400">Fit-out tracking</p>
            <FormGrid>
              <div><Label>Site handover date</Label><Input type="date" value={f.handoverDate} onChange={e=>set("handoverDate",e.target.value)}/></div>
              <div><Label>Rent-free period (days)</Label><Input type="number" value={f.rentFreeDays} onChange={e=>set("rentFreeDays",e.target.value)}/></div>
              <div><Label>Rent commencement date</Label><Input type="date" value={f.rentStartDate} onChange={e=>set("rentStartDate",e.target.value)}/></div>
            </FormGrid>
          </>
        )}
        {f.stage==="dead" && <div><Label>Reason for rejection</Label><Textarea rows={2} value={f.deadReason} onChange={e=>set("deadReason",e.target.value)} placeholder="Why did this fall through?"/></div>}
      </div>
    </Sheet>
  );
}

/* ── Task Form ── */
function TaskForm({ctx,initial,onClose}) {
  const {saveTask,state,me} = ctx;
  const [f,setF]=useState(initial||{
    title:"", desc:"", linkType:"", linkId:"",
    assignedTo:me.id, due:todayISO(), urgency:"Medium", status:"Pending",
  });
  const set=(k,v)=>setF(s=>({...s,[k]:v}));
  const options = f.linkType==="deal"
    ? state.deals.map(d=>({id:d.id,label:(ctx.brandById(d.brandId)?.name||"")+" · "+(ctx.propById(d.propertyId)?.market||"")}))
    : f.linkType==="property" ? state.properties.map(p=>({id:p.id,label:p.market})) : [];
  const submit=()=>{if(!f.title){alert("Give the task a title.");return;}saveTask(f);onClose();};

  return (
    <Sheet title={initial?"Edit task":"New task"} onClose={onClose} footer={<Btn className="w-full" onClick={submit}>{initial?"Save changes":"Add task"}</Btn>}>
      <div className="space-y-3">
        <div><Label>Title</Label><Input value={f.title} onChange={e=>set("title",e.target.value)}/></div>
        <div><Label>Description</Label><Textarea rows={2} value={f.desc} onChange={e=>set("desc",e.target.value)}/></div>
        <FormGrid>
          <div><Label>Assign to</Label>
            <Select value={f.assignedTo} onChange={e=>set("assignedTo",e.target.value)}>
              {state.users.map(u=><option key={u.id} value={u.id}>{u.name}{u.id===me.id?" (you)":""}</option>)}
            </Select>
          </div>
          <div><Label>Due date</Label><Input type="date" value={f.due} onChange={e=>set("due",e.target.value)}/></div>
          <div><Label>Link to</Label><Select value={f.linkType} onChange={e=>{set("linkType",e.target.value);set("linkId","");}}><option value="">Nothing</option><option value="deal">A deal</option><option value="property">A property</option></Select></div>
          {f.linkType && <div><Label>Record</Label><Select value={f.linkId} onChange={e=>set("linkId",e.target.value)}><option value="">Select…</option>{options.map(o=><option key={o.id} value={o.id}>{o.label}</option>)}</Select></div>}
          <div><Label>Urgency</Label><Select value={f.urgency} onChange={e=>set("urgency",e.target.value)}>{URGENCY.map(x=><option key={x}>{x}</option>)}</Select></div>
          <div><Label>Status</Label><Select value={f.status} onChange={e=>set("status",e.target.value)}>{TASK_STATUS.map(x=><option key={x}>{x}</option>)}</Select></div>
        </FormGrid>
        {f.assignedTo!==me.id && (
          <div className="rounded-lg bg-teal-50 border border-teal-200 px-3 py-2 text-xs text-teal-700">
            This task will appear in {state.users.find(u=>u.id===f.assignedTo)?.name?.split(" ")[0]}'s "Assigned to me" section on their dashboard.
          </div>
        )}
      </div>
    </Sheet>
  );
}

/* ── Log Form ── */
function LogForm({ctx,parent,onClose}) {
  const {addLog} = ctx;
  const [type,setType]=useState(ACTIVITY_TYPES[0]);
  const [notes,setNotes]=useState("");
  const submit=()=>{if(!notes.trim()){alert("Add a note for this touchpoint.");return;}addLog(parent.type,parent.id,{type,notes});onClose();};
  return (
    <Sheet title="Log a touchpoint" onClose={onClose} footer={<Btn className="w-full" onClick={submit}>Save log</Btn>}>
      <div className="space-y-3">
        <p className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500"><Clock className="h-3.5 w-3.5"/>Timestamp and your name are recorded automatically.</p>
        <div><Label>Activity type</Label><Select value={type} onChange={e=>setType(e.target.value)}>{ACTIVITY_TYPES.map(a=><option key={a}>{a}</option>)}</Select></div>
        <div><Label>What was discussed</Label><Textarea rows={4} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Detailed notes…"/></div>
      </div>
    </Sheet>
  );
}

/* ── Add User Modal (Admin only) ── */
function AddUserModal({ctx,onClose}) {
  const {saveUser} = ctx;
  const [f,setF]=useState({name:"",email:"",role:"field",passwordHash:"demo123"});
  const set=(k,v)=>setF(s=>({...s,[k]:v}));
  const submit=()=>{
    if(!f.name||!f.email){alert("Name and email are required.");return;}
    saveUser({...f, id:uid("u"), createdAt:new Date().toISOString()});
    onClose();
  };
  return (
    <Sheet title="Add team member" onClose={onClose} footer={<Btn className="w-full" onClick={submit}>Add member</Btn>}>
      <div className="space-y-3">
        <div><Label>Full name</Label><Input value={f.name} onChange={e=>set("name",e.target.value)} placeholder="Keshav Singh"/></div>
        <div><Label>Work email</Label><Input type="email" value={f.email} onChange={e=>set("email",e.target.value)} placeholder="keshav@mgc.in"/></div>
        <div><Label>Role</Label><Select value={f.role} onChange={e=>set("role",e.target.value)}>
          <option value="field">Field Agent</option>
          <option value="admin">Admin / Co-Founder</option>
        </Select></div>
        {!SUPABASE_ENABLED && (
          <div><Label>Initial password (demo mode)</Label><Input value={f.passwordHash} onChange={e=>set("passwordHash",e.target.value)}/></div>
        )}
        <p className="text-xs text-slate-400">The new member can sign in and change their password after joining.</p>
      </div>
    </Sheet>
  );
}
