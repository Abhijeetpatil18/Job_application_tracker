import { BriefcaseBusiness, Send, MessagesSquare, CircleCheck, CircleX } from 'lucide-react'
import { day, statuses } from './jobs'

const icons = [BriefcaseBusiness, Send, MessagesSquare, CircleCheck, CircleX]
const dates = Array.from({length: 21}, (_, i) => day(20-i))

function Trend({rows, index}) {
  const values = dates.slice(6).map((end,i) => rows.filter(job => {
    const date = job.appliedDate.slice(0,10)
    return date >= dates[i] && date <= end
  }).length)
  const min = Math.min(...values)
  const range = Math.max(1, Math.max(...values)-min)
  let prev
  const path = values.map((n,i) => {
    const x = i*6, y = 29-(n-min)*23/range
    const segment = i ? `C ${x-3} ${prev} ${x-3} ${y} ${x} ${y}` : `M0 ${y}`
    prev = y
    return segment
  }).join(' ')
  return <svg viewBox="-2 0 88 40" className="trend" aria-hidden="true">
    <defs><linearGradient id={'fill'+index} x2="0" y2="1">
      <stop stopColor="currentColor" stopOpacity=".24"/>
      <stop offset="1" stopColor="currentColor" stopOpacity="0"/>
    </linearGradient></defs>
    <path d={path+' L84 40 H0 Z'} fill={`url(#fill${index})`}/>
    <path d={path} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
}

export function Summary({rows, filter}) {
  return <section className="summary" aria-label="Application totals">
    {['Total', ...statuses].map((name,i) => {
      const Icon = icons[i]
      const group = i ? rows.filter(row => row.status === name) : rows
      return <button key={name} className={'metric '+name} onClick={()=>filter(i ? name : '')}
        title={'View '+(i ? name : 'all')+' applications • Chart shows rolling weekly counts'}>
        <span className="metricLabel"><span className="tile"><Icon size={18}/></span>{i ? name : 'Total applications'}</span>
        <span className="value">{group.length}<Trend rows={group} index={i}/></span>
      </button>
    })}
  </section>
}

export function Analytics({rows}) {
  const weeks = [3,2,1,0].map(i => {
    const start = day(i*7+6), end = day(i*7)
    const label = d => new Date(d+'T00:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'})
    return [label(start)+' – '+label(end), rows.filter(r=>r.appliedDate.slice(0,10)>=start && r.appliedDate.slice(0,10)<=end).length]
  })
  function chart(title, entries, max) {
    return <section className="panel chart"><h2>{title}</h2>
      {entries.map(([name,count])=><div key={name} className={name}>
        <span>{name}</span><strong>{count}</strong>
        <div className="bar"><div style={{width:100*count/(max||1)+'%'}}/></div>
      </div>)}
    </section>
  }
  return <div className="analytics">
    {chart('Weekly applications', weeks, Math.max(...weeks.map(w=>w[1])))}
    {chart('Status breakdown', statuses.map(s=>[s, rows.filter(r=>r.status===s).length]), rows.length)}
  </div>
}
