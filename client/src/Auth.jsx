import { useEffect, useState } from 'react'
import { Layers, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { api, online } from './api'
import './auth.css'

function AccountForm({onSuccess}) {
  const [signup, setSignup] = useState(false)
  const [shown, setShown] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      onSuccess(await api(signup ? '/auth/signup' : '/auth/login', 'POST', data))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return <main className="auth">
    <div className="brand"><span><Layers size={23}/></span>Trackly</div>
    <form className="panel" onSubmit={submit}>
      <h1>{signup ? 'Create your account' : 'Welcome back'}</h1>
      <p>{signup ? 'Keep your job applications in one place.' : 'Log in to your application tracker.'}</p>
      <fieldset disabled={busy}>
        <label>Email address
          <input type="email" name="email" autoComplete="email" placeholder="you@example.com" required maxLength={254}/>
        </label>
        <label htmlFor="password">Password</label>
        <div className="password">
          <input key={String(signup)} id="password" type={shown?'text':'password'} name="password"
            autoComplete={signup?'new-password':'current-password'} placeholder={signup?'At least 8 characters':'Enter your password'}
            required minLength={8} maxLength={128}/>
          <button type="button" className="icon" aria-label={shown?'Hide password':'Show password'} onClick={()=>setShown(!shown)}>
            {shown?<EyeOff/>:<Eye/>}
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        <button className="primary">{busy?'Please wait…':signup?'Create account':'Log in'}<ArrowRight size={17}/></button>
        <p className="alternate">{signup?'Already have an account?':'New to Trackly?'}{' '}
          <button type="button" onClick={()=>{setSignup(!signup);setShown(false);setError('')}}>{signup?'Log in':'Sign up'}</button>
        </p>
      </fieldset>
    </form>
  </main>
}

export default function Auth({Dashboard}) {
  const [user, setUser] = useState(undefined)
  const [error, setError] = useState('')
  useEffect(()=>{
    if (!online) return
    document.documentElement.classList.toggle('dark',localStorage.getItem('theme')==='dark')
    const end = ()=>setUser(null)
    const sync = event=>{ if (event.key==='trackly.auth') window.location.reload() }
    window.addEventListener('session-ended',end)
    window.addEventListener('storage',sync)
    api('/auth/me').then(setUser).catch(err=>{
      if (err.status===401) setUser(null)
      else setError(err.message)
    })
    return ()=>{
      window.removeEventListener('session-ended',end)
      window.removeEventListener('storage',sync)
    }
  },[])
  function changeAccount(account) {
    setError('')
    setUser(account)
    localStorage.setItem('trackly.auth',crypto.randomUUID())
  }
  async function logout() {
    try {
      await api('/auth/logout','POST')
      changeAccount(null)
    } catch (err) {
      setError('Logout failed. '+err.message)
    }
  }
  if (!online) return <Dashboard/>
  if (user===undefined) return <main className="empty" role="status">{error || 'Checking your session…'}
    {error && <button className="control" onClick={()=>window.location.reload()}>Retry</button>}
  </main>
  if (!user) return <AccountForm onSuccess={changeAccount}/>
  return <>
    {error && <p className="empty" role="alert">{error}</p>}
    <Dashboard user={user} logout={logout}/>
  </>
}
