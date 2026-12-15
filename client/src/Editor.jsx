import { useEffect, useRef, useState } from 'react'
import { Trash2, X } from 'lucide-react'
import { day, statuses } from './jobs'

export default function Editor({job, close, commit}) {
  const ref = useRef(null)
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(()=>{ref.current.showModal()}, [])
  async function submit(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    if (!confirm) {
      for (const key of ['company','role','description']) data[key] = data[key].trim()
      if (!data.company || !data.role) return setError('Enter a company and job role.')
    }
    setError('')
    setBusy(true)
    try {
      await commit(confirm ? null : data)
    } catch(e) {
      setError(e.message)
      setBusy(false)
    }
  }
  return <dialog ref={ref} aria-labelledby="editorTitle" onCancel={e=>{e.preventDefault(); if(!busy) close()}}>
    <form onSubmit={submit}>
      <div className="line"><h2 id="editorTitle">{confirm ? 'Delete application?' : job._id ? 'Edit application' : 'Add application'}</h2>
        <button className="icon" type="button" aria-label="Close" disabled={busy} onClick={close}><X/></button></div>
      {confirm && <p>Delete your application for {job.role} at {job.company}? This cannot be undone.</p>}
      <fieldset disabled={busy || confirm} hidden={confirm}>
        <label>Company<input name="company" placeholder="Company name" defaultValue={job.company} required maxLength={100}/></label>
        <label>Job role<input name="role" placeholder="Job title" defaultValue={job.role} required maxLength={100}/></label>
        <div className="pair">
          <label>Date applied<input name="appliedDate" type="date" required defaultValue={job.appliedDate?.slice(0,10) || day()}/></label>
          <label>Status<select name="status" defaultValue={job.status}>{statuses.map(s=><option key={s}>{s}</option>)}</select></label>
        </div>
        <label>Description (optional)<textarea name="description" rows="4" maxLength={2000} defaultValue={job.description} placeholder="Job details or notes"/></label>
      </fieldset>
      {error && <p role="alert">{error}</p>}
      <footer>
        {job._id && !confirm && <button type="button" className="icon danger" aria-label="Delete application" disabled={busy} onClick={()=>{setError('');setConfirm(true)}}><Trash2/></button>}
        <button type="button" className="control" disabled={busy} onClick={()=>confirm ? setConfirm(false) : close()}>Cancel</button>
        <button className={'primary '+(confirm?'red':'')} disabled={busy}>{busy ? 'Saving…' : confirm ? 'Delete' : job._id ? 'Save changes' : 'Add application'}</button>
      </footer>
    </form>
  </dialog>
}
