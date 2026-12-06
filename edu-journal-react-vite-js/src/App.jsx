import React, { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, Users, UsersRound, CalendarCheck, Wallet, Calculator,
  GraduationCap, Archive, BarChart3, Settings, Bell, Search, Plus, Menu,
  Moon, Sun, Globe, ChevronDown, MoreHorizontal, Download, Filter,
  TrendingUp, CircleDollarSign, Clock3, Check, X, AlertCircle,
  UserRound, CalendarDays, CreditCard, Eye, Pencil, RotateCcw, Trash2,
  History, Save, FileText, Phone, BookOpen
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar
} from "recharts";

/* EDU JOURNAL — frontend demo.
   Persistent data is stored in versioned localStorage keys.
   For production/multi-user use, replace storage helpers with API calls. */

const STORAGE_KEY = "edu_journal_v2";
const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};
const seed = {
  students: [
    { id:"st-1", name:"Ali Valiyev", phone:"+998 90 123 45 67", parent:"Vali Valiyev", parentPhone:"+998 90 111 22 33", group:"IELTS Beginner", course:"English", price:500000, discount:20, paid:400000, status:"active", createdAt:"2026-12-01", note:"" },
    { id:"st-2", name:"Madina Karimova", phone:"+998 91 222 33 44", parent:"Dilnoza Karimova", parentPhone:"+998 91 222 33 55", group:"General English A2", course:"English", price:450000, discount:10, paid:405000, status:"active", createdAt:"2026-12-01", note:"" },
    { id:"st-3", name:"Sardor Akbarov", phone:"+998 93 333 44 55", parent:"Akbar Akbarov", parentPhone:"+998 93 333 44 66", group:"Frontend React", course:"Programming", price:700000, discount:0, paid:350000, status:"active", createdAt:"2026-12-02", note:"" },
    { id:"st-4", name:"Zarina Ismoilova", phone:"+998 94 444 55 66", parent:"Nodira Ismoilova", parentPhone:"+998 94 444 55 77", group:"IELTS Beginner", course:"English", price:500000, discount:15, paid:425000, status:"active", createdAt:"2026-12-02", note:"" },
    { id:"st-5", name:"Javohir Sobirov", phone:"+998 95 555 66 77", parent:"Sobir Sobirov", parentPhone:"+998 95 555 66 88", group:"General English A2", course:"English", price:450000, discount:0, paid:450000, status:"archived", createdAt:"2026-11-01", note:"" }
  ],
  groups: [
    { id:"gr-1", name:"IELTS Beginner", course:"English", teacher:"Malika Xasanova", schedule:"Du / Chor / Jum · 14:00", students:8, price:500000 },
    { id:"gr-2", name:"General English A2", course:"English", teacher:"Azizbek Rahimov", schedule:"Se / Pay / Shan · 10:00", students:12, price:450000 },
    { id:"gr-3", name:"Frontend React", course:"Programming", teacher:"Bekzod Aliyev", schedule:"Du / Chor / Jum · 16:00", students:9, price:700000 }
  ],
  attendance: [],
  payments: [],
  commission: {},
  theme:"light",
  lang:"uz"
};

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed;
    const parsed = JSON.parse(raw);
    return {
      ...seed, ...parsed,
      students: Array.isArray(parsed.students) ? parsed.students : seed.students,
      groups: Array.isArray(parsed.groups) ? parsed.groups : seed.groups,
      attendance: Array.isArray(parsed.attendance) ? parsed.attendance : [],
      payments: Array.isArray(parsed.payments) ? parsed.payments : [],
      commission: parsed.commission || {}
    };
  } catch (error) {
    console.error("EDU JOURNAL storage read error:", error);
    return seed;
  }
}
const money = n => new Intl.NumberFormat("uz-UZ").format(Number(n)||0) + " so‘m";
const dueFor = s => Math.max(0, Number(s.price||0) * (1-Number(s.discount||0)/100));
const translations = {
  uz:{dashboard:"Bosh sahifa",students:"O‘quvchilar",groups:"Guruhlar",attendance:"Davomat jurnali",payments:"To‘lovlar",salary:"Maosh kalkulyatori",teachers:"Ustozlar",archive:"Arxiv",reports:"Hisobotlar",settings:"Sozlamalar",welcome:"Xush kelibsiz!",overview:"O‘quv markazingiz bo‘yicha umumiy ko‘rsatkichlar",totalStudents:"Jami o‘quvchilar",activeStudents:"Faol o‘quvchilar",groupsCount:"Guruhlar",monthlyIncome:"Jami tushum",addStudent:"O‘quvchi qo‘shish",search:"Qidirish...",name:"F.I.Sh.",phone:"Telefon",group:"Guruh",payment:"To‘lov",status:"Holati",actions:"Amallar",save:"Saqlash",cancel:"Bekor qilish"},
  ru:{dashboard:"Главная",students:"Ученики",groups:"Группы",attendance:"Посещаемость",payments:"Платежи",salary:"Калькулятор зарплаты",teachers:"Преподаватели",archive:"Архив",reports:"Отчёты",settings:"Настройки",welcome:"Добро пожаловать!",overview:"Общая статистика учебного центра",totalStudents:"Всего учеников",activeStudents:"Активные ученики",groupsCount:"Группы",monthlyIncome:"Поступления",addStudent:"Добавить ученика",search:"Поиск...",name:"Ф.И.О.",phone:"Телефон",group:"Группа",payment:"Оплата",status:"Статус",actions:"Действия",save:"Сохранить",cancel:"Отмена"},
  en:{dashboard:"Dashboard",students:"Students",groups:"Groups",attendance:"Attendance",payments:"Payments",salary:"Salary calculator",teachers:"Teachers",archive:"Archive",reports:"Reports",settings:"Settings",welcome:"Welcome back!",overview:"Learning center overview",totalStudents:"Total students",activeStudents:"Active students",groupsCount:"Groups",monthlyIncome:"Total income",addStudent:"Add student",search:"Search...",name:"Full name",phone:"Phone",group:"Group",payment:"Payment",status:"Status",actions:"Actions",save:"Save",cancel:"Cancel"},
  ko:{dashboard:"대시보드",students:"학생",groups:"그룹",attendance:"출석부",payments:"결제",salary:"급여 계산기",teachers:"교사",archive:"보관함",reports:"보고서",settings:"설정",welcome:"환영합니다!",overview:"교육 센터 개요",totalStudents:"전체 학생",activeStudents:"재학생",groupsCount:"그룹",monthlyIncome:"총 수입",addStudent:"학생 추가",search:"검색...",name:"이름",phone:"전화번호",group:"그룹",payment:"결제",status:"상태",actions:"작업",save:"저장",cancel:"취소"}
};
const navItems=[["dashboard",LayoutDashboard],["students",Users],["groups",UsersRound],["attendance",CalendarCheck],["payments",Wallet],["salary",Calculator],["teachers",GraduationCap],["archive",Archive],["reports",BarChart3],["settings",Settings]];
const statusInfo = {
  present:{label:"Vaqtida keldi",emoji:"✅",cls:"present"},
  late:{label:"Kechikdi",emoji:"⭕",cls:"late"},
  absent:{label:"Kelmadi",emoji:"❌",cls:"absent"}
};

function App(){
  const [data,setData]=useState(loadData);
  const [page,setPage]=useState("dashboard");
  const [role,setRole]=useState("admin");
  const [sidebarOpen,setSidebarOpen]=useState(false);
  const [query,setQuery]=useState("");
  const [modal,setModal]=useState(null);
  const [selectedStudent,setSelectedStudent]=useState(null);
  const [selectedGroup,setSelectedGroup]=useState(data.groups[0]?.name || "");
  const [attendanceDate,setAttendanceDate]=useState(todayISO());
  const [toast,setToast]=useState("");
  const t=translations[data.lang]||translations.uz;

  useEffect(()=>{
    try { localStorage.setItem(STORAGE_KEY,JSON.stringify(data)); }
    catch(e){ console.error("Saqlashda xatolik",e); setToast("Brauzer xotirasi to‘ldi. Ma’lumotlarni eksport qiling."); }
  },[data]);
  useEffect(()=>{document.documentElement.dataset.theme=data.theme;},[data.theme]);
  useEffect(()=>{if(!toast)return;const id=setTimeout(()=>setToast(""),2800);return()=>clearTimeout(id);},[toast]);
  useEffect(()=>{const handler=e=>setPage(e.detail);window.addEventListener("edu-nav",handler);return()=>window.removeEventListener("edu-nav",handler);},[]);

  const active=data.students.filter(s=>s.status==="active");
  const archived=data.students.filter(s=>s.status==="archived");
  const totalIncome=active.reduce((sum,s)=>sum+Number(s.paid||0),0);
  const debt=active.reduce((sum,s)=>sum+Math.max(0,dueFor(s)-Number(s.paid||0)),0);
  const update=(patch)=>setData(prev=>({...prev,...patch}));
  const saveStudent=(student)=>{
    setData(prev=>{
      const exists=prev.students.some(s=>s.id===student.id);
      return {...prev,students:exists?prev.students.map(s=>s.id===student.id?student:s):[...prev.students,student]};
    });
    setModal(null);setSelectedStudent(student);setToast("O‘quvchi ma’lumotlari saqlandi.");
  };
  const changeStudentStatus=(id,status)=>{
    setData(prev=>({...prev,students:prev.students.map(s=>s.id===id?{...s,status}:s)}));
    setToast(status==="archived"?"O‘quvchi arxivga o‘tkazildi.":"O‘quvchi qayta faollashtirildi.");
  };
  const markAttendance=(studentId,status)=>{
    setData(prev=>{
      const existing=prev.attendance.find(a=>a.studentId===studentId&&a.group===selectedGroup&&a.date===attendanceDate);
      const record={id:existing?.id||`att-${studentId}-${selectedGroup}-${attendanceDate}`,studentId,group:selectedGroup,date:attendanceDate,status,markedAt:new Date().toISOString(),markedBy:"Joriy foydalanuvchi"};
      return {...prev,attendance:existing?prev.attendance.map(a=>a.id===existing.id?record:a):[...prev.attendance,record]};
    });
  };
  const exportBackup=()=>{
    const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`edu-journal-backup-${todayISO()}.json`;a.click();URL.revokeObjectURL(url);
  };
  const importBackup=e=>{
    const file=e.target.files?.[0];if(!file)return;
    const reader=new FileReader();
    reader.onload=()=>{try{const parsed=JSON.parse(reader.result);if(!Array.isArray(parsed.students)||!Array.isArray(parsed.attendance))throw new Error("Noto‘g‘ri backup");update({...seed,...parsed});setToast("Backup muvaffaqiyatli tiklandi.");}catch(err){setToast("Backup faylini o‘qib bo‘lmadi.");}};
    reader.readAsText(file);e.target.value="";
  };

  return <div className="app-shell" data-theme={data.theme}>
    {sidebarOpen&&<div className="mobile-overlay" onClick={()=>setSidebarOpen(false)}/>}
    <aside className={`sidebar ${sidebarOpen?"sidebar-open":""}`}>
      <div className="brand"><div className="brand-mark"><GraduationCap size={23}/></div><div><strong>EDU JOURNAL</strong><span>Education management</span></div><button className="icon-btn sidebar-close" onClick={()=>setSidebarOpen(false)}><X size={18}/></button></div>
      <div className="workspace"><div className="workspace-avatar">D</div><div><b>Datasite Academy</b><small>Education center</small></div><ChevronDown size={15}/></div>
      <div className="nav-label">ASOSIY MENYU</div>
      <nav className="nav-list">{navItems.map(([key,Icon])=><button key={key} className={`nav-item ${page===key?"active":""}`} onClick={()=>{setPage(key);setQuery("");setSidebarOpen(false);}}><Icon size={18}/><span>{t[key]}</span></button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon">?</div><b>Yordam kerakmi?</b><small>Qo‘llab-quvvatlash markazi</small><button onClick={()=>setToast("Administrator bilan bog‘laning.")}>Yordam olish</button></div><div className="profile-mini"><div className="avatar">YK</div><div><b>Yaxyobek</b><small>{role==="admin"?"Super Admin":role==="teacher"?"Ustoz":role==="manager"?"Menejer":"Ota-ona"}</small></div><MoreHorizontal size={19}/></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="top-left"><button className="icon-btn mobile-menu" onClick={()=>setSidebarOpen(true)}><Menu size={21}/></button><div className="breadcrumb">Pages <span>/</span> <b>{t[page]}</b></div></div>
        <div className="top-actions"><label className="role-switch"><UserRound size={15}/><select value={role} onChange={e=>setRole(e.target.value)}><option value="admin">Admin</option><option value="manager">Menejer</option><option value="teacher">Ustoz</option><option value="parent">Ota-ona</option></select></label><button className="icon-btn" onClick={()=>setPage("settings")}><Bell size={19}/></button><button className="icon-btn" onClick={()=>update({theme:data.theme==="light"?"dark":"light"})}>{data.theme==="light"?<Moon size={19}/>:<Sun size={19}/>}</button><label className="language-select"><Globe size={17}/><select value={data.lang} onChange={e=>update({lang:e.target.value})}><option value="uz">UZ</option><option value="ru">RU</option><option value="en">EN</option><option value="ko">KO</option></select></label><div className="avatar top-avatar">YK</div></div>
      </header>
      <div className="page-content">
        {page==="dashboard"&&<Dashboard t={t} active={active} groups={data.groups} income={totalIncome} debt={debt} attendance={data.attendance}/>}
        {(page==="students"||page==="archive")&&<StudentsPage t={t} page={page} students={page==="archive"?archived:active} query={query} setQuery={setQuery} onAdd={()=>setModal({type:"student"})} onView={s=>setSelectedStudent(s)} onEdit={s=>setModal({type:"student",student:s})} onArchive={id=>changeStudentStatus(id,"archived")} onRestore={id=>changeStudentStatus(id,"active")}/>}
        {page==="groups"&&<GroupsPage groups={data.groups} students={active} onAdd={()=>setModal({type:"group"})}/>}
        {page==="attendance"&&<AttendancePage groups={data.groups} students={active} records={data.attendance} selectedGroup={selectedGroup} setSelectedGroup={setSelectedGroup} date={attendanceDate} setDate={setAttendanceDate} mark={markAttendance}/>}
        {page==="payments"&&<PaymentsPage students={active} payments={data.payments} onAdd={s=>setModal({type:"payment",student:s})}/>}
        {page==="salary"&&<SalaryPage students={active} groups={data.groups} commission={data.commission} setCommission={v=>update({commission:v})}/>}
        {page==="teachers"&&<TeachersPage groups={data.groups}/>}
        {page==="reports"&&<ReportsPage income={totalIncome} debt={debt} students={active} attendance={data.attendance}/>}
        {page==="settings"&&<SettingsPage data={data} update={update} exportBackup={exportBackup} importBackup={importBackup}/>}
      </div>
    </main>
    {modal?.type==="group"&&<GroupModal onClose={()=>setModal(null)} onSave={group=>{setData(prev=>({...prev,groups:[...prev.groups,group]}));setSelectedGroup(group.name);setModal(null);setToast("Yangi guruh muvaffaqiyatli yaratildi.");}}/>}
    {modal?.type==="student"&&<StudentModal student={modal.student} groups={data.groups} onClose={()=>setModal(null)} onSave={saveStudent}/>}
    {modal?.type==="payment"&&<PaymentModal student={modal.student} onClose={()=>setModal(null)} onSave={p=>{setData(prev=>({...prev,payments:[...prev.payments,p],students:prev.students.map(s=>s.id===p.studentId?{...s,paid:Number(s.paid||0)+p.amount}:s)}));setModal(null);setToast("To‘lov qayd etildi.");}}/>}
    {selectedStudent&&<StudentDetail student={data.students.find(s=>s.id===selectedStudent.id)||selectedStudent} attendance={data.attendance.filter(a=>a.studentId===selectedStudent.id)} payments={data.payments.filter(p=>p.studentId===selectedStudent.id)} onClose={()=>setSelectedStudent(null)} onEdit={s=>{setSelectedStudent(null);setModal({type:"student",student:s});}}/>}
    {toast&&<div className="toast"><Check size={17}/>{toast}</div>}
  </div>;
}

function Heading({title,subtitle,action}){return <div className="page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>;}
function StatCard({title,value,change,icon:Icon,tone}){return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={20}/></div><div className="stat-title">{title}</div><div className="stat-value">{value}</div><div className="stat-change"><TrendingUp size={14}/><span>{change}</span></div></div>;}
function Dashboard({t,active,groups,income,debt,attendance}){
 const chart=[{name:"Yan",v:2.4},{name:"Fev",v:3.1},{name:"Mar",v:2.8},{name:"Apr",v:4.2},{name:"May",v:3.8},{name:"Iyun",v:5.1},{name:"Iyul",v:4.6},{name:"Avg",v:6.2},{name:"Sen",v:5.8},{name:"Okt",v:7.1},{name:"Noy",v:6.7},{name:"Dek",v:8.2}];
 const todayRecords=attendance.filter(a=>a.date===todayISO());
 return <><Heading title={t.welcome} subtitle={t.overview} action={<span className="status status-blue">Ma’lumotlar avtomatik saqlanadi</span>}/><div className="stats-grid"><StatCard title={t.totalStudents} value={active.length} change="Faol bazada" icon={Users} tone="blue"/><StatCard title={t.activeStudents} value={active.length} change="Joriy holat" icon={GraduationCap} tone="green"/><StatCard title={t.groupsCount} value={groups.length} change="Faol guruhlar" icon={UsersRound} tone="purple"/><StatCard title={t.monthlyIncome} value={money(income)} change="Qayd etilgan" icon={CircleDollarSign} tone="orange"/></div>
 <div className="dashboard-grid"><section className="panel chart-panel"><div className="panel-heading"><div><h3>Daromad statistikasi</h3><p>Namunaviy grafik — backend ulanganda real davr bo‘yicha hisoblanadi</p></div></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chart}><defs><linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3769e8" stopOpacity={.22}/><stop offset="100%" stopColor="#3769e8" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)"/><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill:"var(--muted)",fontSize:12}}/><YAxis axisLine={false} tickLine={false} tick={{fill:"var(--muted)",fontSize:12}}/><Tooltip/><Area type="monotone" dataKey="v" stroke="#3769e8" strokeWidth={3} fill="url(#incomeFill)"/></AreaChart></ResponsiveContainer></div></section>
 <section className="panel"><div className="panel-heading"><div><h3>Davomat holati</h3><p>Bugungi qaydlar</p></div></div><div className="finance-total">{todayRecords.length}</div><span className="muted small">Bugun belgilangan davomatlar</span>{["present","late","absent"].map(k=><div className="finance-row" key={k}><span>{statusInfo[k].emoji} {statusInfo[k].label}</span><b>{todayRecords.filter(a=>a.status===k).length}</b></div>)}</section></div>
 <div className="bottom-grid"><section className="panel"><div className="panel-heading"><div><h3>Guruhlar</h3><p>Faol guruhlar ro‘yxati</p></div></div>{groups.map(g=><div className="group-line" key={g.id}><div className="group-avatar">{g.course==="English"?"EN":"IT"}</div><div className="group-info"><b>{g.name}</b><small>{g.teacher}</small></div><div className="group-count">{g.students}<small> o‘quvchi</small></div></div>)}</section><section className="panel"><div className="panel-heading"><div><h3>Tezkor amallar</h3><p>Asosiy bo‘limlarga o‘tish</p></div></div><div className="quick-actions"><a href="#students" onClick={e=>{e.preventDefault();window.dispatchEvent(new CustomEvent("edu-nav",{detail:"students"}));}}><span className="quick-icon blue"><Plus/></span><b>O‘quvchilar</b></a><a href="#attendance" onClick={e=>{e.preventDefault();window.dispatchEvent(new CustomEvent("edu-nav",{detail:"attendance"}));}}><span className="quick-icon green"><CalendarCheck/></span><b>Davomat</b></a><a href="#payments" onClick={e=>{e.preventDefault();window.dispatchEvent(new CustomEvent("edu-nav",{detail:"payments"}));}}><span className="quick-icon purple"><Wallet/></span><b>To‘lovlar</b></a><a href="#salary" onClick={e=>{e.preventDefault();window.dispatchEvent(new CustomEvent("edu-nav",{detail:"salary"}));}}><span className="quick-icon orange"><Calculator/></span><b>Maosh</b></a></div></section></div></>;
}
function StudentsPage({t,page,students,query,setQuery,onAdd,onView,onEdit,onArchive,onRestore}){
 return <><Heading title={page==="archive"?t.archive:t.students} subtitle={page==="archive"?"Arxivlangan o‘quvchilar — tarixiy ma’lumotlar saqlanadi":"O‘quvchilarni qo‘shish, ko‘rish va boshqarish"} action={page==="students"&&<button className="btn btn-primary" onClick={onAdd}><Plus size={17}/>{t.addStudent}</button>}/><div className="panel table-panel"><div className="table-toolbar"><div className="search-box"><Search size={17}/><input placeholder={t.search} value={query} onChange={e=>setQuery(e.target.value)}/></div><span className="muted small">Jami: {students.length} ta</span></div><div className="table-scroll"><table><thead><tr><th>{t.name}</th><th>{t.phone}</th><th>Ota-ona</th><th>{t.group}</th><th>Oylik narx</th><th>Chegirma</th><th>To‘langan</th><th>{t.status}</th><th>{t.actions}</th></tr></thead><tbody>{students.map(s=><tr key={s.id}><td><div className="person-cell"><div className="avatar">{initials(s.name)}</div><div><b>{s.name}</b><small>ID: {s.id}</small></div></div></td><td>{s.phone}</td><td><b className="normal-weight">{s.parent||"—"}</b><small className="table-sub">{s.parentPhone||""}</small></td><td>{s.group}</td><td>{money(s.price)}</td><td><span className="discount-tag">{s.discount}%</span></td><td>{money(s.paid)}</td><td><span className={`status ${page==="archive"?"status-gray":"status-green"}`}>{page==="archive"?"Arxivda":"Faol"}</span></td><td><div className="row-actions"><button className="mini-action" title="Ko‘rish" onClick={()=>onView(s)}><Eye size={16}/></button><button className="mini-action" title="Tahrirlash" onClick={()=>onEdit(s)}><Pencil size={15}/></button>{page==="archive"?<button className="mini-action" onClick={()=>onRestore(s.id)} title="Tiklash"><RotateCcw size={15}/></button>:<button className="mini-action danger-action" onClick={()=>onArchive(s.id)} title="Arxivlash"><Archive size={15}/></button>}</div></td></tr>)}</tbody></table>{students.length===0&&<div className="empty-state">Hozircha ma’lumot yo‘q.</div>}</div></div></>;
}
function initials(name=""){return name.split(" ").filter(Boolean).slice(0,2).map(x=>x[0]).join("").toUpperCase();}
function GroupsPage({groups,students,onAdd}){
 return <><Heading title="Guruhlar" subtitle="O‘zingizga kerakli o‘quv guruhlarini yarating va boshqaring" action={<button className="btn btn-primary" onClick={onAdd}><Plus size={16}/> Yangi guruh yaratish</button>}/>
 <div className="group-cards">{groups.map(g=><div className="panel group-card" key={g.id}><div className="group-card-top"><div className="course-avatar">{String(g.course||"").toLowerCase().includes("english")?"EN":String(g.course||"").slice(0,2).toUpperCase()}</div><span className="status status-green">Faol</span></div><h3>{g.name}</h3><p>{g.course} kursi</p><div className="group-meta"><span><UserRound size={15}/>{g.teacher||"Ustoz biriktirilmagan"}</span><span><CalendarDays size={15}/>{g.schedule||"Dars vaqti belgilanmagan"}</span><span><Users size={15}/>{students.filter(s=>s.group===g.name).length} nafar o‘quvchi</span></div><div className="group-card-bottom"><b>{money(g.price)} <small>/ oy</small></b></div></div>)}
 {groups.length===0&&<div className="panel empty-state">Hozircha guruhlar yo‘q. “Yangi guruh yaratish” tugmasini bosib birinchi guruhingizni yarating.</div>}</div></>;
}

function GroupModal({onClose,onSave}){
 const [form,setForm]=useState({name:"",course:"English",teacher:"",schedule:"",price:500000});
 const set=(key,value)=>setForm(prev=>({...prev,[key]:value}));
 const submit=e=>{e.preventDefault();if(!form.name.trim())return alert("Guruh nomini kiriting.");if(!form.teacher.trim())return alert("Ustoz ismini kiriting.");onSave({...form,id:`gr-${Date.now()}`,name:form.name.trim(),course:form.course.trim(),teacher:form.teacher.trim(),schedule:form.schedule.trim(),price:Number(form.price)||0,students:0});};
 return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><form className="modal" onSubmit={submit}>
 <div className="modal-head"><div><h2>Yangi guruh yaratish</h2><p>Guruh ma’lumotlarini kiriting. Yaratilgach, o‘quvchi qo‘shish formasidagi guruh tanlovida ushbu guruh ko‘rinadi.</p></div><button type="button" className="icon-btn" onClick={onClose}><X/></button></div>
 <div className="form-grid"><Field label="Guruh nomi" value={form.name} onChange={v=>set("name",v)} required/>
 <label className="field"><span>Kurs yo‘nalishi</span><select value={form.course} onChange={e=>set("course",e.target.value)}><option>English</option><option>Programming</option><option>Matematika</option><option>Rus tili</option><option>Koreys tili</option><option>Boshqa</option></select></label>
 <Field label="Ustoz F.I.Sh." value={form.teacher} onChange={v=>set("teacher",v)} required/><Field label="Dars jadvali va vaqti" value={form.schedule} onChange={v=>set("schedule",v)} placeholder="Du / Chor / Jum · 14:00"/><Field label="Oylik to‘lov (so‘m)" type="number" value={form.price} onChange={v=>set("price",v)}/></div>
 <div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={onClose}>Bekor qilish</button><button className="btn btn-primary" type="submit"><Save size={16}/> Guruhni saqlash</button></div></form></div>;
}
function AttendancePage({groups,students,records,selectedGroup,setSelectedGroup,date,setDate,mark}){
 const groupStudents=students.filter(s=>s.group===selectedGroup);
 const dayRecords=records.filter(a=>a.group===selectedGroup&&a.date===date);
 const getStatus=id=>dayRecords.find(a=>a.studentId===id)?.status;
 const counts=["present","late","absent"].map(k=>dayRecords.filter(a=>a.status===k).length);
 const history=records.filter(a=>a.group===selectedGroup).sort((a,b)=>b.date.localeCompare(a.date));
 return <><Heading title="Davomat jurnali" subtitle="Guruh, sana va har bir o‘quvchi bo‘yicha davomat tarixi"/><div className="attendance-summary"><div><span className="att-dot present-dot"/>Vaqtida <b>{counts[0]}</b></div><div><span className="att-dot late-dot"/>Kechikdi <b>{counts[1]}</b></div><div><span className="att-dot absent-dot"/>Kelmadi <b>{counts[2]}</b></div><div><b>{dayRecords.length}/{groupStudents.length}</b> belgilangan</div></div>
 <section className="panel table-panel"><div className="table-toolbar"><label className="field inline-field"><span>Guruh</span><select value={selectedGroup} onChange={e=>setSelectedGroup(e.target.value)}>{groups.map(g=><option key={g.id}>{g.name}</option>)}</select></label><label className="field inline-field"><span>Dars sanasi</span><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><span className="muted small">Har bir belgi tanlanganda avtomatik saqlanadi</span></div><div className="attendance-list">{groupStudents.map((s,i)=>{const status=getStatus(s.id);return <div className="attendance-row" key={s.id}><div className="attendance-person"><div className="avatar">{initials(s.name)}</div><div><b>{s.name}</b><small>#{i+1} · {s.phone}</small></div></div><div className="attendance-buttons"><button className={status==="present"?"selected present-selected":""} onClick={()=>mark(s.id,"present")} title="Vaqtida keldi">✅</button><button className={status==="late"?"selected late-selected":""} onClick={()=>mark(s.id,"late")} title="Kechikdi">⭕</button><button className={status==="absent"?"selected absent-selected":""} onClick={()=>mark(s.id,"absent")} title="Kelmadi">❌</button><span className={`status-label ${status?status:"not-marked"}`}>{status?statusInfo[status].label:"Belgilanmagan"}</span></div></div>})}{groupStudents.length===0&&<div className="empty-state">Bu guruhda faol o‘quvchi yo‘q.</div>}</div></section>
 <section className="panel history-panel"><div className="panel-heading"><div><h3><History size={16}/> Davomat tarixi</h3><p>Tanlangan guruh bo‘yicha barcha qaydlar</p></div><span className="status status-blue">{history.length} ta qayd</span></div>{history.length===0?<div className="empty-state">Hozircha davomat qaydlari mavjud emas.</div>:<div className="table-scroll"><table><thead><tr><th>Sana</th><th>O‘quvchi</th><th>Guruh</th><th>Holat</th><th>Qayd vaqti</th></tr></thead><tbody>{history.map(a=>{const s=students.find(x=>x.id===a.studentId)||{name:"Arxivlangan o‘quvchi"};return <tr key={a.id}><td>{formatDate(a.date)}</td><td><b>{s.name}</b></td><td>{a.group}</td><td><span className={`status ${a.status==="present"?"status-green":a.status==="late"?"status-orange":"status-red"}`}>{statusInfo[a.status]?.emoji} {statusInfo[a.status]?.label}</span></td><td>{new Date(a.markedAt).toLocaleTimeString("uz-UZ",{hour:"2-digit",minute:"2-digit"})}</td></tr>})}</tbody></table></div>}</section></>;}
function formatDate(d){if(!d)return "—";const [y,m,day]=d.split("-");return `${day}.${m}.${y}`;}
function PaymentsPage({students,payments,onAdd}){const total=payments.reduce((a,p)=>a+p.amount,0);return <><Heading title="To‘lovlar" subtitle="O‘quvchilar to‘lovlari va qarzdorlik nazorati"/><div className="stats-grid three"><StatCard title="Qo‘shimcha qayd etilgan to‘lovlar" value={money(total)} change="To‘lovlar tarixi" icon={Wallet} tone="green"/><StatCard title="O‘quvchilar soni" value={students.length} change="Faol" icon={Users} tone="blue"/><StatCard title="Qarzdorlik" value={money(students.reduce((a,s)=>a+Math.max(0,dueFor(s)-s.paid),0))} change="Joriy hisob" icon={AlertCircle} tone="orange"/></div><div className="panel table-panel"><div className="panel-heading"><div><h3>O‘quvchilar balanslari</h3><p>O‘quvchi bo‘yicha chegirma, to‘lov va qoldiq</p></div></div><div className="table-scroll"><table><thead><tr><th>O‘quvchi</th><th>Guruh</th><th>Asosiy narx</th><th>Chegirma</th><th>To‘lanishi kerak</th><th>To‘langan</th><th>Qoldiq</th><th>Amal</th></tr></thead><tbody>{students.map(s=>{const due=dueFor(s),balance=Math.max(0,due-s.paid);return <tr key={s.id}><td><b>{s.name}</b></td><td>{s.group}</td><td>{money(s.price)}</td><td>{s.discount}%</td><td>{money(due)}</td><td className="green-text">{money(s.paid)}</td><td className={balance?"red-text":"green-text"}>{money(balance)}</td><td><button className="mini-action" onClick={()=>onAdd(s)}><Plus size={15}/> To‘lov</button></td></tr>})}</tbody></table></div></div></>;}
function SalaryPage({students,groups,commission,setCommission}){const [teacher,setTeacher]=useState(groups[0]?.teacher||"");const group=groups.find(g=>g.teacher===teacher)||groups[0];const list=students.filter(s=>s.group===group?.name);const percent=Number(commission[teacher]??40);const total=list.reduce((a,s)=>a+Number(s.paid||0),0);return <><Heading title="Maosh kalkulyatori" subtitle="Ustoz maoshini har bir o‘quvchining real to‘lovi asosida hisoblash"/><div className="salary-controls panel"><label className="field"><span>Ustoz</span><select value={teacher} onChange={e=>setTeacher(e.target.value)}>{groups.map(g=><option key={g.id}>{g.teacher}</option>)}</select></label><label className="field"><span>Ustoz foizi (%)</span><input type="number" min="0" max="100" value={percent} onChange={e=>setCommission({...commission,[teacher]:Math.max(0,Math.min(100,Number(e.target.value)))})}/></label><div className="salary-total"><small>Hisoblangan maosh</small><b>{money(total*percent/100)}</b></div></div><div className="panel table-panel"><div className="panel-heading"><div><h3>{group?.name} — o‘quvchilar</h3><p>Faqat real kiritilgan to‘lovlar asosida</p></div></div><div className="table-scroll"><table><thead><tr><th>O‘quvchi</th><th>To‘lov</th><th>Foiz</th><th>Ustoz maoshi</th></tr></thead><tbody>{list.map(s=><tr key={s.id}><td>{s.name}</td><td>{money(s.paid)}</td><td>{percent}%</td><td className="green-text"><b>{money(s.paid*percent/100)}</b></td></tr>)}</tbody></table></div></div></>;}
function TeachersPage({groups}){return <><Heading title="Ustozlar" subtitle="O‘qituvchilar va ularga biriktirilgan guruhlar"/><div className="group-cards">{[...new Set(groups.map(g=>g.teacher))].map(name=><div className="panel teacher-card" key={name}><div className="teacher-avatar">{initials(name)}</div><h3>{name}</h3><p>O‘qituvchi</p>{groups.filter(g=>g.teacher===name).map(g=><div className="teacher-info" key={g.id}><span>Guruh</span><b>{g.name}</b></div>)}</div>)}</div></>;}
function ReportsPage({income,debt,students,attendance}){const byStatus=["present","late","absent"].map(k=>({name:statusInfo[k].label,value:attendance.filter(a=>a.status===k).length}));return <><Heading title="Hisobotlar" subtitle="Akademik va moliyaviy ko‘rsatkichlar"/><div className="stats-grid three"><StatCard title="Faol o‘quvchilar" value={students.length} change="Joriy holat" icon={Users} tone="blue"/><StatCard title="To‘lovlar" value={money(income)} change="Jami kiritilgan" icon={Wallet} tone="green"/><StatCard title="Qarzdorlik" value={money(debt)} change="Ochiq balans" icon={AlertCircle} tone="orange"/></div><section className="panel chart-panel"><div className="panel-heading"><div><h3>Davomat holatlari</h3><p>Jurnalga kiritilgan barcha davomat qaydlari</p></div></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={byStatus}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)"/><XAxis dataKey="name" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false}/><Tooltip/><Bar dataKey="value" fill="#3769e8" radius={[7,7,0,0]}/></BarChart></ResponsiveContainer></div></section></>;}
function SettingsPage({data,update,exportBackup,importBackup}){return <><Heading title="Sozlamalar" subtitle="Til, ko‘rinish va ma’lumotlar zaxirasini boshqarish"/><div className="settings-grid"><section className="panel settings-card"><div className="settings-icon"><Globe/></div><h3>Til</h3><p>Interfeys tilini tanlang</p><select value={data.lang} onChange={e=>update({lang:e.target.value})}><option value="uz">🇺🇿 O‘zbekcha</option><option value="ru">🇷🇺 Русский</option><option value="en">🇬🇧 English</option><option value="ko">🇰🇷 한국어</option></select></section><section className="panel settings-card"><div className="settings-icon"><Moon/></div><h3>Ko‘rinish</h3><p>Light yoki Dark rejim</p><div className="theme-options"><button className={data.theme==="light"?"theme-active":""} onClick={()=>update({theme:"light"})}><Sun size={18}/> Light</button><button className={data.theme==="dark"?"theme-active":""} onClick={()=>update({theme:"dark"})}><Moon size={18}/> Dark</button></div></section><section className="panel settings-card"><div className="settings-icon"><Save/></div><h3>Ma’lumotlar zaxirasi</h3><p>Backup yarating yoki oldingi nusxani tiklang</p><button className="btn btn-primary backup-btn" onClick={exportBackup}><Download size={16}/> Backup yuklab olish</button><label className="btn btn-secondary backup-btn">Backup tiklash<input type="file" accept="application/json" onChange={importBackup} hidden/></label></section><section className="panel settings-card"><div className="settings-icon"><Globe/></div><h3>Ijtimoiy tarmoqlar</h3><p>Markazning rasmiy sahifalari</p><div className="social-links"><a href="https://t.me/" target="_blank" rel="noreferrer">Telegram ↗</a><a href="https://instagram.com/" target="_blank" rel="noreferrer">Instagram ↗</a><a href="https://youtube.com/" target="_blank" rel="noreferrer">YouTube ↗</a></div></section></div><div className="storage-warning"><AlertCircle size={17}/> Hozircha ma’lumotlar ushbu brauzer va qurilmada saqlanadi. Boshqa qurilmadan kirish va markaz bo‘yicha umumiy ma’lumotlar bazasi uchun backend kerak.</div></>;}
function StudentModal({student,groups,onClose,onSave}){const [form,setForm]=useState(student||{name:"",phone:"",parent:"",parentPhone:"",group:groups[0]?.name||"",course:"English",price:500000,discount:0,paid:0,status:"active",note:""});const set=(k,v)=>setForm(p=>({...p,[k]:v}));const submit=e=>{e.preventDefault();if(Number(form.discount)<0||Number(form.discount)>100)return alert("Chegirma 0 dan 100 gacha bo‘lishi kerak.");onSave({...form,id:form.id||`st-${Date.now()}`,price:Number(form.price),discount:Number(form.discount),paid:Number(form.paid),createdAt:form.createdAt||todayISO()});};return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><form className="modal" onSubmit={submit}><div className="modal-head"><div><h2>{student?"O‘quvchini tahrirlash":"Yangi o‘quvchi qo‘shish"}</h2><p>Ma’lumotlarni kiriting. Saqlangandan keyin profilni ochish mumkin.</p></div><button type="button" className="icon-btn" onClick={onClose}><X/></button></div><div className="form-grid"><Field label="O‘quvchi F.I.Sh." value={form.name} onChange={v=>set("name",v)} required/><Field label="Telefon raqami" value={form.phone} onChange={v=>set("phone",v)} required/><Field label="Ota-ona F.I.Sh." value={form.parent} onChange={v=>set("parent",v)}/><Field label="Ota-ona telefoni" value={form.parentPhone} onChange={v=>set("parentPhone",v)}/><label className="field"><span>Guruh</span><select value={form.group} onChange={e=>set("group",e.target.value)}>{groups.map(g=><option key={g.id}>{g.name}</option>)}</select></label><Field label="Kurs" value={form.course} onChange={v=>set("course",v)}/><Field label="Oylik narx (so‘m)" type="number" value={form.price} onChange={v=>set("price",v)}/><Field label="Chegirma (%)" type="number" value={form.discount} onChange={v=>set("discount",v)}/><Field label="Jami to‘langan (so‘m)" type="number" value={form.paid} onChange={v=>set("paid",v)}/><Field label="Izoh" value={form.note||""} onChange={v=>set("note",v)}/></div><div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={onClose}>Bekor qilish</button><button className="btn btn-primary" type="submit"><Save size={16}/> Saqlash</button></div></form></div>;}
function StudentDetail({student,attendance,payments,onClose,onEdit}){const due=dueFor(student),balance=Math.max(0,due-Number(student.paid||0));return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><section className="modal detail-modal"><div className="modal-head"><div><h2>O‘quvchi profili</h2><p>Shaxsiy ma’lumotlar va o‘quv tarixi</p></div><button className="icon-btn" onClick={onClose}><X/></button></div><div className="profile-header"><div className="profile-big-avatar">{initials(student.name)}</div><div><h2>{student.name}</h2><span className={`status ${student.status==="active"?"status-green":"status-gray"}`}>{student.status==="active"?"Faol":"Arxivda"}</span><p>{student.group} · {student.course}</p></div><button className="btn btn-secondary" onClick={()=>onEdit(student)}><Pencil size={15}/> Tahrirlash</button></div><div className="detail-grid"><Detail label="Telefon" value={student.phone}/><Detail label="Ota-ona" value={student.parent||"—"}/><Detail label="Ota-ona telefoni" value={student.parentPhone||"—"}/><Detail label="Ro‘yxatga olingan" value={formatDate(student.createdAt)}/><Detail label="Oylik narx" value={money(student.price)}/><Detail label="Chegirma" value={`${student.discount}%`}/><Detail label="To‘lanishi kerak" value={money(due)}/><Detail label="To‘langan" value={money(student.paid)}/><Detail label="Qarzdorlik" value={money(balance)}/><Detail label="Izoh" value={student.note||"—"}/></div><div className="detail-section"><h3>Davomat tarixi ({attendance.length})</h3>{attendance.length?attendance.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(a=><div className="history-item" key={a.id}><span>{formatDate(a.date)}</span><b>{statusInfo[a.status]?.emoji} {statusInfo[a.status]?.label}</b></div>):<p className="muted small">Davomat hali kiritilmagan.</p>}</div><div className="detail-section"><h3>To‘lovlar tarixi ({payments.length})</h3>{payments.length?payments.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(p=><div className="history-item" key={p.id}><span>{formatDate(p.date)} · {p.method}</span><b className="green-text">{money(p.amount)}</b></div>):<p className="muted small">Alohida to‘lov qaydlari mavjud emas.</p>}</div></section></div>;}
function Detail({label,value}){return <div className="detail-item"><small>{label}</small><b>{value}</b></div>;}
function PaymentModal({student,onClose,onSave}){const [amount,setAmount]=useState("");const [method,setMethod]=useState("Naqd");const [date,setDate]=useState(todayISO());return <div className="modal-backdrop"><form className="modal payment-modal" onSubmit={e=>{e.preventDefault();if(Number(amount)<=0)return;onSave({id:`pay-${Date.now()}`,studentId:student.id,amount:Number(amount),method,date,createdAt:new Date().toISOString()});}}><div className="modal-head"><div><h2>To‘lov kiritish</h2><p>{student.name} · {student.group}</p></div><button type="button" className="icon-btn" onClick={onClose}><X/></button></div><div className="form-grid"><Field label="Summa (so‘m)" type="number" value={amount} onChange={setAmount} required/><Field label="Sana" type="date" value={date} onChange={setDate}/><label className="field"><span>To‘lov usuli</span><select value={method} onChange={e=>setMethod(e.target.value)}><option>Naqd</option><option>Bank kartasi</option><option>Bank o‘tkazmasi</option></select></label></div><div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={onClose}>Bekor qilish</button><button className="btn btn-primary">To‘lovni saqlash</button></div></form></div>;}
function Field({label,value,onChange,type="text",required=false}){return <label className="field"><span>{label}</span><input type={type} value={value??""} required={required} onChange={e=>onChange(e.target.value)}/></label>;}

export default App;
