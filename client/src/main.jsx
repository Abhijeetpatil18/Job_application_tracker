import { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { Layers, BriefcaseBusiness, ChartNoAxesColumn, Moon, Sun, Plus, Search, ChevronDown,
  ChevronLeft, ChevronRight, ListFilter, ArrowDownUp, List, LayoutGrid, Ellipsis } from 'lucide-react'
import { FcGoogle } from 'react-icons/fc'
import { FaAmazon, FaMicrosoft } from 'react-icons/fa'
import { SiSpotify, SiAirbnb, SiStripe, SiNetflix, SiGithub, SiMeta, SiNotion } from 'react-icons/si'
import { Summary, Analytics } from './Dashboard'
import Editor from './Editor'
import Auth from './Auth'
import { jobs, statuses } from './jobs'
import '@fontsource-variable/inter'
import './style.css'

const marks = {
  google: <FcGoogle/>, spotify: <SiSpotify color="#1db954"/>, amazon: <FaAmazon/>,
  airbnb: <SiAirbnb color="#ff385c"/>, stripe: <SiStripe color="#635bff"/>,
  netflix: <SiNetflix color="#e50914"/>, github: <SiGithub/>, meta: <SiMeta color="#087bea"/>,
  notion: <SiNotion/>, microsoft: <span className="windows"><FaMicrosoft/></span>,
  figma: <svg viewBox="0 0 20 30"><path fill="#f24e1e" d="M10 0H5a5 5 0 000 10h5z"/>
    <path fill="#ff7262" d="M10 0h5a5 5 0 010 10h-5z"/><path fill="#a259ff" d="M10 10H5a5 5 0 000 10h5z"/>
    <circle fill="#1abcfe" cx="15" cy="15" r="5"/><path fill="#0acf83" d="M10 20H5a5 5 0 105 5z"/></svg>
}
const pageSize = 8
const format = new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'})
function Application({job, edit}) {
  const key = job.company.toLowerCase()
  return <button className="row" onClick={edit} aria-label={'Edit '+job.role+' at '+job.company}>
    <span className="company"><span className="logo">{Object.hasOwn(marks,key) ? marks[key] : job.company[0].toUpperCase()}</span>
      <span>{job.company}</span></span>
    <span className="role">{job.role}</span>
    <time>{format.format(new Date(job.appliedDate.slice(0,10)+'T00:00:00'))}</time>
    <span className={'badge '+job.status}>{job.status}</span>
    <Ellipsis className="more" size={20}/>
  </button>
}

function Dropdown({label, value, change, children, icon:Icon}) {
  return <label className="control dropdown"><Icon size={16}/><select aria-label={label} value={value} onChange={e=>change(e.target.value)}>{children}</select><ChevronDown size={15}/></label>
}

function App({user, logout}) {
  const [rows,setRows] = useState(null)
  const [error,setError] = useState('')
  const [editing,setEditing] = useState(null)
  const [dark,setDark] = useState(()=>localStorage.getItem('theme')==='dark')
  const [analytics,setAnalytics] = useState(false)
  const [grid,setGrid] = useState(false)
  const [search,setSearch] = useState('')
  const [status,setStatus] = useState('')
  const [sort,setSort] = useState('Newest first')
  const [page,setPage] = useState(1)

  async function load() {
    setError('')
    try { setRows(await jobs.list()) }
    catch(e) { setError(e.message) }
  }
  useEffect(()=>{load()},[])
  useEffect(()=>{
    document.documentElement.classList.toggle('dark',dark)
    localStorage.setItem('theme',dark?'dark':'light')
  },[dark])

  function filter(s) {
    setAnalytics(false)
    setSearch('')
    setStatus(s)
    setPage(1)
  }
  async function commit(data) {
    const id = editing._id
    if (!data) {
      await jobs.remove(id)
      setRows(rows.filter(r=>r._id!==id))
    } else if (id) {
      const updated = await jobs.update(id,data)
      setRows(rows.map(r=>r._id===id ? updated : r))
    } else {
      const added = await jobs.create(data)
      setRows([added,...rows])
      filter('')
      setSort('Newest first')
    }
    setEditing(null)
  }
  const term = search.trim().toLowerCase()
  const results = (rows || []).filter(r=>(!status || r.status===status) &&
    [r.company,r.role].some(field=>field.toLowerCase().includes(term)))
  results.sort((a,b)=>sort==='Company A–Z' ? a.company.localeCompare(b.company) :
    (sort==='Newest first' ? -1 : 1)*a.appliedDate.localeCompare(b.appliedDate))
  const pages = Math.max(1, Math.ceil(results.length/pageSize))
  const current = Math.min(page,pages)
  const start = (current-1)*pageSize

  return <>
    <header><div className="wrap top">
      <div className="brand"><span><Layers size={23}/></span>Trackly</div>
      <nav>
        <button aria-pressed={!analytics} onClick={()=>setAnalytics(false)}><BriefcaseBusiness/>Applications</button>
        <button aria-pressed={analytics} onClick={()=>setAnalytics(true)}><ChartNoAxesColumn/>Analytics</button>
      </nav>
      <div className="profile">
        <button className="icon" aria-label="Toggle dark mode" onClick={()=>setDark(!dark)}>{dark?<Sun/>:<Moon/>}</button>
        {user && <><span className="avatar" title={user.email}>{user.email[0].toUpperCase()}</span>
          <button className="signout" onClick={logout}>Log out</button></>}
      </div>
    </div></header>
    <main className="wrap">
      <div className="line intro"><div>
        <h1>{analytics?'Analytics':'Job applications'}</h1>
        <p>{analytics?'See how your job search is progressing.':'Track and manage your job applications in one place.'}</p>
      </div><button className="primary" disabled={!rows} onClick={()=>setEditing({})}><Plus size={19}/>Add application</button></div>
      {!rows ? <section className="panel empty" role="status">{error ? <>Could not load applications. {error}<button className="control" onClick={load}>Retry</button></> : 'Loading applications…'}</section> : <>
        <Summary rows={rows} filter={filter}/>
        {analytics ? <Analytics rows={rows}/> : <section className="panel">
          <div className="toolbar">
            <label className="control search"><Search size={18}/><input aria-label="Search applications" type="search" placeholder="Company or role" value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}/></label>
            <Dropdown label="Filter status" icon={ListFilter} value={status} change={v=>{setStatus(v);setPage(1)}}>
              <option value="">All statuses</option>{statuses.map(s=><option key={s}>{s}</option>)}
            </Dropdown>
            <Dropdown label="Sort by" icon={ArrowDownUp} value={sort} change={v=>{setSort(v);setPage(1)}}>
              <option>Newest first</option><option>Oldest first</option><option>Company A–Z</option>
            </Dropdown>
            <div className="switch">{[List,LayoutGrid].map((Icon,i)=><button key={i} aria-label={i?'Grid view':'List view'} aria-pressed={grid===!!i} onClick={()=>setGrid(!!i)}><Icon size={18}/></button>)}</div>
          </div>
          <div className={grid?'grid':'list'}>
            {!grid && <div className="row headings"><span>Company</span><span>Job role</span><span>Date applied</span><span>Status</span></div>}
            {results.slice(start,start+pageSize).map(job=><Application key={job._id} job={job} edit={()=>setEditing(job)}/>)}
          </div>
          {!results.length ? <div className="empty">{rows.length ? <>No matching applications<button className="control" onClick={()=>filter('')}>Clear filters</button></> : 'Add your first application to get started.'}</div> :
          <footer><span>Showing {start+1}–{Math.min(start+pageSize,results.length)} of {results.length}</span>
            <button className="control" aria-label="Previous page" disabled={current===1} onClick={()=>setPage(current-1)}><ChevronLeft/></button>
            {Array.from({length:Math.min(5,pages)},(_,i)=>i+Math.max(1,Math.min(current-2,pages-4))).map(n=>
              <button className="number control" aria-current={current===n?'page':undefined} key={n} onClick={()=>setPage(n)}>{n}</button>)}
            <button className="control" aria-label="Next page" disabled={current===pages} onClick={()=>setPage(current+1)}><ChevronRight/></button>
          </footer>}
        </section>}
      </>}
    </main>
    {editing && <Editor job={editing} commit={commit} close={()=>setEditing(null)}/>}
  </>
}
createRoot(document.getElementById('root')).render(<Auth Dashboard={App}/>)
