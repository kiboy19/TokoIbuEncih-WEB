import { useState, useEffect } from 'react'

type AuthState = {
  token: string | null
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  user: any | null
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setAuth: (t: string, u: any) => void
  clear: () => void
}

let _setters: ((s: Partial<AuthState>) => void)[] = []

function subscribe(setter: (s: Partial<AuthState>) => void) {
  _setters.push(setter)
  return () => {
    _setters = _setters.filter(s => s !== setter)
  }
}

let state: AuthState = {
  token: localStorage.getItem('token'),
  user: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!) : null,
  setAuth: (t, u) => {
    localStorage.setItem('token', t)
    localStorage.setItem('user', JSON.stringify(u))
    update({ token: t, user: u })
  },
  clear: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    update({ token: null, user: null })
  }
}

function update(s: Partial<AuthState>) {
  state = { ...state, ...s }
  _setters.forEach(fn => fn(s))
}

export function useAuth(): AuthState {
  const [snap, setSnap] = useState(state)
  useEffect(() => subscribe(s => setSnap(prev => ({ ...prev, ...s }))), [])
  return snap
}
