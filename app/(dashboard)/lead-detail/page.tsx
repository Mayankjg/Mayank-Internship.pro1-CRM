"use client";

import { useState } from 'react';

const TABS = ['Overview', 'Notes', 'Reminders', 'Tasks', 'Activity Log'];

const INITIAL_TASKS = [
  { name: 'Send Proposal', due: '05 Jun 2026', done: false },
  { name: 'Schedule Demo', due: '06 Jun 2026', done: false },
  { name: 'Follow-up Call', due: '10 Jun 2026', done: false },
];

const TIMELINE = [
  {
    date: 'Today - 01 Jun 2026',
    events: [
      {
        cls: { background: '#ECFDF5', color: '#10B981' },
        icon: 'ti-pencil',
        title: 'Note added by Rahul Arya',
        sub: 'Interested in annual pricing. Meeting scheduled for Friday.',
        time: '10:30 AM',
      },
      {
        cls: { background: '#FFFBEB', color: '#F59E0B' },
        icon: 'ti-bell',
        title: 'Follow-up reminder created',
        sub: 'Call Rahul Sharma on 03 Jun 2026 at 11:00 AM',
        time: '10:20 AM',
      },
      {
        cls: { background: '#EFF6FF', color: '#3B82F6' },
        icon: 'ti-arrow-right',
        title: 'Lead assigned to Rahul Arya',
        sub: 'Lead assigned by Admin',
        time: '10:15 AM',
      },
    ],
  },
  {
    date: 'Yesterday - 31 May 2026',
    events: [
      {
        cls: { background: '#EEF1FE', color: '#4F6EF7' },
        icon: 'ti-plus',
        title: 'Lead created',
        sub: 'Lead created by Admin via Facebook Ads',
        time: '4:20 PM',
      },
    ],
  },
];

const styles = `
.lead-detail-page *{box-sizing:border-box;margin:0;padding:0}
.lead-detail-page{
  --bg-primary:#ffffff;
  --bg-secondary:#F8F9FC;
  --bg-tertiary:#F1F3F8;
  --border:#E8EBF0;
  --border-med:#D1D5DB;
  --text:#111827;
  --muted:#6B7280;
  --subtle:#9CA3AF;
  --accent:#4F6EF7;
  --accent-light:#EEF1FE;
  --accent-border:#C7D2FE;
  --green:#10B981;
  --green-light:#ECFDF5;
  --green-dark:#065F46;
  --amber:#F59E0B;
  --amber-light:#FFFBEB;
  --amber-dark:#92400E;
  --amber-border:#FDE68A;
  --blue:#3B82F6;
  --blue-light:#EFF6FF;
  --red:#EF4444;
  --red-light:#FEF2F2;
  --sidebar:#0F1117;
  --sidebar-active:#1E2230;
  font-family:'Poppins',system-ui,sans-serif;
  background:var(--bg-secondary);
  color:var(--text);
  min-height:100vh;
  font-size:14px;
  font-weight:500;
  zoom:1.06;
}
.lead-detail-page button,
.lead-detail-page input,
.lead-detail-page select,
.lead-detail-page textarea{font-weight:inherit}
.app{display:flex;height:100vh;overflow:hidden}
.sidebar{
  width:60px;background:var(--sidebar);
  display:flex;flex-direction:column;align-items:center;
  padding:14px 0;gap:3px;flex-shrink:0;z-index:20;
}
.sb-logo{
  width:34px;height:34px;border-radius:9px;background:var(--accent);
  display:flex;align-items:center;justify-content:center;
  color:#fff;font-weight:600;font-size:15px;margin-bottom:18px;
}
.sb-item{
  width:42px;height:42px;border-radius:9px;display:flex;
  align-items:center;justify-content:center;cursor:pointer;
  color:#6B7280;font-size:19px;position:relative;transition:background 0.12s,color 0.12s;
}
.sb-item:hover{background:#1A1F2E;color:#D1D5DB}
.sb-item.active{background:var(--sidebar-active);color:#fff}
.sb-item.active::before{
  content:'';position:absolute;left:0;top:50%;transform:translateY(-50%);
  width:3px;height:22px;background:var(--accent);border-radius:0 3px 3px 0;
}
.sb-avatar{
  width:34px;height:34px;border-radius:50%;background:#2D3748;
  display:flex;align-items:center;justify-content:center;
  color:#fff;font-weight:600;font-size:13px;margin-top:auto;margin-bottom:10px;
}
.main{flex:1;display:flex;flex-direction:column;overflow:hidden}
.topbar{
  background:var(--bg-primary);border-bottom:1px solid var(--border);
  padding:0 24px;height:54px;display:flex;align-items:center;
  justify-content:space-between;flex-shrink:0;
}
.back-btn{
  display:inline-flex;align-items:center;gap:5px;font-size:13px;
  color:var(--accent);background:transparent;border:none;cursor:pointer;
  font-weight:500;font-family:inherit;padding:4px 0;
}
.back-btn:hover{opacity:0.8}
.btn{
  display:inline-flex;align-items:center;gap:5px;padding:7px 13px;
  font-size:12px;font-weight:500;background:var(--bg-primary);
  border:1px solid var(--border);border-radius:8px;cursor:pointer;
  color:var(--text);white-space:nowrap;font-family:inherit;
  transition:background 0.12s,border-color 0.12s;
}
.btn:hover{background:var(--bg-secondary)}
.btn.danger{color:#B91C1C;border-color:#FECACA}
.btn.danger:hover{background:#FEF2F2}
.content{flex:1;overflow:auto;padding:20px 24px}
.hero{
  background:var(--bg-primary);border-radius:16px;border:1px solid var(--border);
  padding:18px 22px;margin-bottom:16px;
  display:flex;align-items:flex-start;gap:16px;flex-wrap:wrap;
}
.avatar-lg{
  width:54px;height:54px;border-radius:50%;background:var(--accent-light);
  display:flex;align-items:center;justify-content:center;
  font-weight:600;font-size:17px;color:var(--accent);flex-shrink:0;
}
.hero-meta{flex:1;min-width:200px}
.hero-name{font-size:21px;font-weight:600;color:var(--text)}
.hero-sub{font-size:13px;color:var(--muted);margin-top:3px}
.pills-row{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.pill{font-size:11px;padding:3px 9px;border-radius:20px;font-weight:500;display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.pill-green{background:#DCFCE7;color:#166534}
.pill-warm{background:var(--amber-light);color:var(--amber-dark)}
.pill-meta{background:var(--bg-secondary);border:1px solid var(--border);color:var(--muted)}
.pill-accent{background:var(--accent-light);border:1px solid var(--accent-border);color:var(--accent)}
.pill-tag{background:var(--bg-secondary);border:1px solid var(--border);color:var(--muted)}
.pill-good{background:var(--green-light);color:var(--green-dark)}
.score-badge{
  text-align:center;background:var(--bg-secondary);border-radius:12px;
  padding:12px 18px;border:1px solid var(--border);flex-shrink:0;
}
.score-num{font-size:28px;font-weight:600;color:var(--text);line-height:1}
.score-label{font-size:11px;color:var(--muted);margin-top:2px}
.score-bar{width:78px;height:4px;background:var(--border);border-radius:4px;margin:8px auto 0;overflow:hidden}
.score-fill{height:4px;background:var(--green);border-radius:4px}
.grid3{display:grid;grid-template-columns:23% 53% 23%;gap:8px}
.col{display:flex;flex-direction:column;gap:12px}
.card{background:var(--bg-primary);border-radius:14px;border:1px solid var(--border);padding:13px 15px}
.card-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:11px}
.card-title{font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:0.07em}
.card-action{font-size:12px;color:var(--accent);cursor:pointer;font-weight:500}
.card-action:hover{text-decoration:underline}
.info-row{display:flex;gap:8px;padding:6px 0;border-bottom:1px solid var(--border);align-items:flex-start;font-size:12px}
.info-row:last-child{border-bottom:none;padding-bottom:0}
.info-icon{color:var(--subtle);width:16px;flex-shrink:0;padding-top:1px}
.info-key{color:var(--muted);width:54px;flex-shrink:0}
.info-val{color:var(--text);flex:1;word-break:break-all}
.info-val.link{color:var(--accent)}
.kpi-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:9px}
.kpi{background:var(--bg-primary);border:1px solid var(--border);border-radius:11px;padding:10px 12px}
.kpi-label{font-size:11px;color:var(--muted);margin-bottom:4px}
.kpi-val{font-size:13px;font-weight:600}
.tabs-wrap{background:var(--bg-primary);border-radius:14px;border:1px solid var(--border);overflow:hidden;display:flex;flex-direction:column;flex:1}
.tabs{display:flex;border-bottom:1px solid var(--border);padding:0 18px;overflow-x:auto;scrollbar-width:none}
.tabs::-webkit-scrollbar{display:none}
.tab{
  padding:13px 13px 11px;font-size:13px;color:var(--muted);
  background:transparent;border:none;border-bottom:2px solid transparent;
  cursor:pointer;white-space:nowrap;font-family:inherit;font-weight:500;
  transition:color 0.12s,border-color 0.12s;
}
.tab.active{font-weight:600;color:var(--accent);border-bottom-color:var(--accent)}
.tab-content{padding:18px 20px;overflow:auto;flex:1}
.section-label{font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:0.07em;margin-bottom:8px}
.summary-box{background:var(--bg-secondary);border-radius:10px;padding:11px 14px;font-size:12px;color:var(--muted);line-height:1.7;margin-bottom:18px}
.tl-group{margin-bottom:14px}
.tl-date{font-size:11px;font-weight:600;color:var(--subtle);text-transform:uppercase;letter-spacing:0.07em;margin-bottom:9px;padding-left:40px}
.tl-item{display:flex;gap:11px;margin-bottom:10px;align-items:flex-start}
.tl-dot{
  width:30px;height:30px;border-radius:50%;display:flex;align-items:center;
  justify-content:center;font-size:14px;flex-shrink:0;border:1px solid var(--border);
}
.tl-body{flex:1;padding-top:3px}
.tl-title{font-size:13px;font-weight:600;color:var(--text)}
.tl-time{font-size:11px;color:var(--subtle);margin-left:7px}
.tl-sub{font-size:12px;color:var(--muted);margin-top:2px}
.task-item{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--border);cursor:pointer;user-select:none}
.task-item:last-child{border-bottom:none;padding-bottom:0}
.task-cb{
  width:17px;height:17px;border-radius:5px;border:2px solid var(--border-med);
  background:var(--bg-primary);display:flex;align-items:center;justify-content:center;
  flex-shrink:0;transition:all 0.12s;
}
.task-cb.done{border-color:var(--green);background:var(--green)}
.task-name{flex:1;font-size:13px;color:var(--text)}
.task-name.done{color:var(--subtle);text-decoration:line-through}
.task-due{font-size:11px;color:var(--subtle)}
.empty{text-align:center;padding:40px 0;color:var(--subtle);font-size:13px}
.priority-row{display:flex;gap:5px}
.pri-btn{
  flex:1;padding:7px 4px;border-radius:8px;font-size:12px;cursor:pointer;
  border:1px solid var(--border);background:transparent;color:var(--muted);
  transition:all 0.12s;font-family:inherit;
}
.pri-btn:hover{background:var(--bg-secondary)}
.pri-btn.active-cold{background:var(--blue-light);color:#1D4ED8;border-color:#BFDBFE;font-weight:600}
.pri-btn.active-warm{background:var(--amber-light);color:var(--amber-dark);border-color:var(--amber-border);font-weight:600}
.pri-btn.active-hot{background:var(--red-light);color:#991B1B;border-color:#FECACA;font-weight:600}
.qa-grid{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:5px}
.reminder-box{background:var(--amber-light);border-radius:10px;padding:12px 14px;border:1px solid var(--amber-border)}
.reminder-title{font-size:13px;font-weight:600;color:var(--amber-dark);display:flex;align-items:center;gap:6px}
.reminder-time{font-size:12px;color:var(--amber);margin-top:3px}
.reminder-desc{font-size:12px;color:var(--amber-dark);margin-top:2px}
.reminder-actions{display:flex;gap:6px;margin-top:10px}
.pip-row{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border);font-size:12px}
.pip-row:last-of-type{border-bottom:none}
.prob-bar{height:5px;background:var(--border);border-radius:5px;margin-top:8px;overflow:hidden}
.prob-fill{height:5px;background:var(--green);border-radius:5px}
.prod-row{display:flex;align-items:center;gap:9px;padding:8px 0;border-bottom:1px solid var(--border)}
.prod-row:last-child{border-bottom:none;padding-bottom:0}
.prod-icon{width:27px;height:27px;border-radius:7px;background:var(--accent-light);display:flex;align-items:center;justify-content:center;color:var(--accent)}
@media(max-width:900px){
  .grid3{grid-template-columns:1fr 1fr}
  .grid3 .col:last-child{grid-column:1/-1}
  .kpi-grid{grid-template-columns:repeat(2,1fr)}
}
@media(max-width:640px){
  .app{flex-direction:column;height:auto;min-height:100vh}
  .sidebar{
    width:100%;flex-direction:row;height:50px;padding:0 10px;
    gap:0;overflow-x:auto;position:sticky;top:0;z-index:30;
  }
  .sidebar::-webkit-scrollbar{display:none}
  .sb-logo{margin-bottom:0;margin-right:10px;flex-shrink:0}
  .sb-item{flex-shrink:0;width:38px;height:38px}
  .sb-item.active::before{left:50%;top:auto;bottom:0;transform:translateX(-50%);width:20px;height:3px;border-radius:3px 3px 0 0}
  .sb-avatar{margin-top:0;margin-left:auto;flex-shrink:0}
  .main{overflow:visible}
  .content{padding:14px}
  .grid3{grid-template-columns:1fr}
  .kpi-grid{grid-template-columns:1fr 1fr}
  .tabs{padding:0 10px}
  .hero{gap:12px}
  .score-badge{flex:1;min-width:130px}
  .topbar{padding:0 14px}
}
@media(max-width:400px){
  .hero-name{font-size:18px}
  .kpi-grid{grid-template-columns:1fr 1fr}
}
`;

function TabContent({ activeTab, tasks, toggleTask }) {
  if (activeTab === 'Overview') {
    return (
      <>
        <div className="section-label">Lead summary</div>
        <div className="summary-box">
          Rahul Sharma from TechNova Solutions is interested in CRM and Marketing Automation solutions.
          Found us via Facebook Ads - looking for an annual plan with advanced features and user management.
        </div>
        <div className="section-label">Activity timeline</div>
        {TIMELINE.map((group) => (
          <div className="tl-group" key={group.date}>
            <div className="tl-date">{group.date}</div>
            {group.events.map((event) => (
              <div className="tl-item" key={`${group.date}-${event.title}`}>
                <div className="tl-dot" style={event.cls}>
                  <i className={`ti ${event.icon}`} style={{ fontSize: 13 }} />
                </div>
                <div className="tl-body">
                  <div>
                    <span className="tl-title">{event.title}</span>
                    <span className="tl-time">{event.time}</span>
                  </div>
                  <div className="tl-sub">{event.sub}</div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </>
    );
  }

  if (activeTab === 'Tasks') {
    return tasks.map((task, index) => (
      <div className="task-item" key={task.name} onClick={() => toggleTask(index)}>
        <div className={`task-cb${task.done ? ' done' : ''}`}>
          {task.done && <i className="ti ti-check" style={{ color: '#fff', fontSize: 10 }} />}
        </div>
        <span className={`task-name${task.done ? ' done' : ''}`}>{task.name}</span>
        <span className="task-due">Due {task.due}</span>
      </div>
    ));
  }

  return <div className="empty">No {activeTab.toLowerCase()} yet.</div>;
}

export default function LeadDetail() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [priority, setPriority] = useState('Warm');
  const [tasks, setTasks] = useState(INITIAL_TASKS);

  const toggleTask = (index) => {
    setTasks((currentTasks) =>
      currentTasks.map((task, taskIndex) =>
        taskIndex === index ? { ...task, done: !task.done } : task,
      ),
    );
  };

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap"
        rel="stylesheet"
      />
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3.x/dist/tabler-icons.min.css" />
      <style>{styles}</style>

      <div className="lead-detail-page">
        <div className="app">
          {/* <div className="sidebar">
            <div className="sb-logo">C</div>
            <div className="sb-item" title="Dashboard"><i className="ti ti-layout-dashboard" /></div>
            <div className="sb-item active" title="Leads"><i className="ti ti-users" /></div>
            <div className="sb-item" title="Contacts"><i className="ti ti-address-book" /></div>
            <div className="sb-item" title="Pipelines"><i className="ti ti-git-branch" /></div>
            <div className="sb-item" title="Products"><i className="ti ti-box" /></div>
            <div className="sb-item" title="Tags"><i className="ti ti-tag" /></div>
            <div className="sb-item" title="Deals"><i className="ti ti-coin" /></div>
            <div className="sb-item" title="Settings"><i className="ti ti-settings" /></div>
            <div className="sb-avatar">N</div>
          </div> */}

          <div className="main">
            {/* <div className="topbar">
              <button className="back-btn" type="button">
                <i className="ti ti-arrow-left" style={{ fontSize: 15 }} /> Back to Leads
              </button>
              <div style={{ display: 'flex', gap: 7 }}>
                <button className="btn" type="button"><i className="ti ti-edit" style={{ fontSize: 14 }} /> Edit</button>
                <button className="btn danger" type="button"><i className="ti ti-trash" style={{ fontSize: 14 }} /> Delete</button>
              </div>
            </div> */}

            <div className="content">
              <div className="hero">
                <div className="avatar-lg">RS</div>
                <div className="hero-meta">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="hero-name">Rahul Sharma</span>
                    <span className="pill pill-green">New</span>
                    <span className="pill pill-warm">Warm</span>
                  </div>
                  <div className="hero-sub">TechNova Solutions</div>
                  <div className="pills-row">
                    <span className="pill pill-meta"><i className="ti ti-git-branch" style={{ fontSize: 11 }} /> Sales Pipeline</span>
                    <span className="pill pill-meta"><i className="ti ti-circle-dot" style={{ fontSize: 11 }} /> First Contact</span>
                    <span className="pill pill-accent"><i className="ti ti-brand-facebook" style={{ fontSize: 11 }} /> Facebook Ads</span>
                    <span className="pill pill-meta"><i className="ti ti-arrow-right" style={{ fontSize: 11 }} /> Rahul Arya</span>
                    <span className="pill pill-tag">Enterprise</span>
                  </div>
                </div>
                <div className="score-badge">
                  <div className="score-num">72</div>
                  <div className="score-label">Lead score</div>
                  <span className="pill pill-good" style={{ marginTop: 6, display: 'inline-block' }}>Good</span>
                  <div className="score-bar"><div className="score-fill" style={{ width: '72%' }} /></div>
                </div>
              </div>

              <div className="grid3">
                <div className="col">
                  <div className="card">
                    <div className="card-header"><span className="card-title">Contact info</span><span className="card-action">Edit</span></div>
                    <div className="info-row"><span className="info-icon"><i className="ti ti-mail" /></span><span className="info-key">Email</span><span className="info-val link">rahul.sharma@example.com</span></div>
                    <div className="info-row"><span className="info-icon"><i className="ti ti-phone" /></span><span className="info-key">Phone</span><span className="info-val link">+91 98765 43210</span></div>
                    <div className="info-row"><span className="info-icon"><i className="ti ti-building" /></span><span className="info-key">Company</span><span className="info-val">TechNova Solutions</span></div>
                    <div className="info-row"><span className="info-icon"><i className="ti ti-world" /></span><span className="info-key">Website</span><span className="info-val link">www.technova.com</span></div>
                    <div className="info-row"><span className="info-icon"><i className="ti ti-brand-facebook" /></span><span className="info-key">Source</span><span className="info-val">Facebook Ads</span></div>
                    <div className="info-row"><span className="info-icon"><i className="ti ti-calendar" /></span><span className="info-key">Created</span><span className="info-val">01 Jun 2026</span></div>
                  </div>

                  <div className="card">
                    <div className="card-header"><span className="card-title">Products</span><span className="card-action">+ Add</span></div>
                    <div className="prod-row">
                      <div className="prod-icon"><i className="ti ti-box" style={{ fontSize: 13 }} /></div>
                      <span style={{ fontSize: 12, fontWeight: 500, flex: 1 }}>CRM Pro License</span>
                      <i className="ti ti-dots" style={{ color: 'var(--subtle)', cursor: 'pointer' }} />
                    </div>
                    <div className="prod-row">
                      <div className="prod-icon"><i className="ti ti-speakerphone" style={{ fontSize: 13 }} /></div>
                      <span style={{ fontSize: 12, fontWeight: 500, flex: 1 }}>Marketing Automation</span>
                      <i className="ti ti-dots" style={{ color: 'var(--subtle)', cursor: 'pointer' }} />
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header"><span className="card-title">Pipeline & Stage</span><span className="card-action">Edit</span></div>
                    <div className="pip-row"><span style={{ color: 'var(--muted)' }}>Pipeline</span><span style={{ fontWeight: 500 }}>Sales Pipeline</span></div>
                    <div className="pip-row"><span style={{ color: 'var(--muted)' }}>Stage</span><span style={{ fontWeight: 500 }}>First Contact</span></div>
                    <div className="pip-row"><span style={{ color: 'var(--muted)' }}>Est. close</span><span style={{ fontWeight: 500 }}>15 Jun 2026</span></div>
                    <div style={{ marginTop: 9 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
                        <span style={{ color: 'var(--muted)' }}>Probability</span>
                        <span style={{ fontWeight: 600, color: 'var(--green)' }}>40%</span>
                      </div>
                      <div className="prob-bar"><div className="prob-fill" style={{ width: '40%' }} /></div>
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header"><span className="card-title">Tags</span><span className="card-action">+ Add</span></div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                      <span className="pill pill-tag">Facebook Ads</span>
                      <span className="pill pill-tag">Hot Lead</span>
                      <span className="pill pill-tag">Enterprise</span>
                    </div>
                  </div>
                </div>

                <div className="col">
                  <div className="kpi-grid">
                    <div className="kpi"><div className="kpi-label">Last contacted</div><div className="kpi-val" style={{ color: 'var(--text)' }}>01 Jun 2026</div></div>
                    <div className="kpi"><div className="kpi-label">Next follow-up</div><div className="kpi-val" style={{ color: 'var(--accent)' }}>03 Jun, 11 AM</div></div>
                    <div className="kpi"><div className="kpi-label">Engagement</div><div className="kpi-val" style={{ color: 'var(--green)' }}>High</div></div>
                    <div className="kpi"><div className="kpi-label">Activity</div><div className="kpi-val" style={{ color: 'var(--amber)' }}>Medium</div></div>
                  </div>

                  <div className="tabs-wrap">
                    <div className="tabs">
                      {TABS.map((tab) => (
                        <button
                          className={`tab${tab === activeTab ? ' active' : ''}`}
                          data-tab={tab}
                          key={tab}
                          onClick={() => setActiveTab(tab)}
                          type="button"
                        >
                          {tab}
                        </button>
                      ))}
                    </div>
                    <div className="tab-content">
                      <TabContent activeTab={activeTab} tasks={tasks} toggleTask={toggleTask} />
                    </div>
                  </div>
                </div>

                <div className="col">
                  <div className="card">
                    <div className="card-header"><span className="card-title">Priority</span></div>
                    <div className="priority-row">
                      {['Cold', 'Warm', 'Hot'].map((level) => (
                        <button
                          className={`pri-btn${priority === level ? ` active-${level.toLowerCase()}` : ''}`}
                          data-p={level}
                          key={level}
                          onClick={() => setPriority(level)}
                          type="button"
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header"><span className="card-title">Quick actions</span></div>
                    <div className="qa-grid">
                      <button className="btn" style={{ fontSize: 11, padding: '6px 8px', justifyContent: 'flex-start' }} type="button"><i className="ti ti-tag" style={{ color: 'var(--accent)' }} /> Add Tag</button>
                      <button className="btn" style={{ fontSize: 11, padding: '6px 8px', justifyContent: 'flex-start' }} type="button"><i className="ti ti-box" style={{ color: 'var(--accent)' }} /> Add Product</button>
                      <button className="btn" style={{ fontSize: 11, padding: '6px 8px', justifyContent: 'flex-start' }} type="button"><i className="ti ti-pencil" style={{ color: 'var(--accent)' }} /> Add Note</button>
                      <button className="btn" style={{ fontSize: 11, padding: '6px 8px', justifyContent: 'flex-start' }} type="button"><i className="ti ti-bell" style={{ color: 'var(--accent)' }} /> Reminder</button>
                      <button className="btn" style={{ fontSize: 11, padding: '6px 8px', justifyContent: 'flex-start' }} type="button"><i className="ti ti-checkbox" style={{ color: 'var(--accent)' }} /> Add Task</button>
                      <button className="btn" style={{ fontSize: 11, padding: '6px 8px', justifyContent: 'flex-start' }} type="button"><i className="ti ti-arrow-up" style={{ color: 'var(--accent)' }} /> Priority</button>
                    </div>
                    <button className="btn" style={{ width: '100%', justifyContent: 'center', fontSize: 12, marginTop: 5 }} type="button">
                      <i className="ti ti-git-branch" style={{ color: 'var(--accent)' }} /> Change Pipeline
                    </button>
                  </div>

                  <div className="card">
                    <div className="card-header"><span className="card-title">Upcoming reminder</span></div>
                    <div className="reminder-box">
                      <div className="reminder-title"><i className="ti ti-bell" style={{ fontSize: 14 }} /> Call Rahul Sharma</div>
                      <div className="reminder-time">03 Jun 2026 - 11:00 AM</div>
                      <div className="reminder-desc">Discuss demo and pricing</div>
                      <div className="reminder-actions">
                        <button className="btn" style={{ fontSize: 11, padding: '4px 10px', borderColor: 'var(--amber-border)' }} type="button">Edit</button>
                        <button className="btn" style={{ fontSize: 11, padding: '4px 10px', background: 'var(--amber-border)', borderColor: 'var(--amber-border)', color: 'var(--amber-dark)' }} type="button">Mark complete</button>
                      </div>
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header"><span className="card-title">Tasks</span><span className="card-action">+ Add Task</span></div>
                    <div>
                      {tasks.map((task, index) => (
                        <div className="task-item" data-i={index} key={task.name} onClick={() => toggleTask(index)} style={{ padding: '7px 0' }}>
                          <div className={`task-cb${task.done ? ' done' : ''}`} style={{ width: 14, height: 14, borderRadius: 4 }}>
                            {task.done && <i className="ti ti-check" style={{ color: '#fff', fontSize: 9 }} />}
                          </div>
                          <span className={`task-name${task.done ? ' done' : ''}`} style={{ fontSize: 12 }}>{task.name}</span>
                          <span className="task-due" style={{ fontSize: 10 }}>{task.due.split(' ')[0]} Jun</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
