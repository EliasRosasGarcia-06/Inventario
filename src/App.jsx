import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db } from './firebase'
import Inventario from './Inventario'
import Chat from './Chat'

export default function App() {
  const [user, setUser] = useState(undefined)
  const [error, setError] = useState('')

  useEffect(() => onAuthStateChanged(auth, async (u) => {
    setUser(u)
    if (!u) return
    try {
      await setDoc(doc(db, 'usuarios', u.uid),
        { email: u.email, ultimoAcceso: serverTimestamp() }, { merge: true })
    } catch {
      setError('Esta cuenta no tiene acceso. Revisa los UID en las reglas.')
      signOut(auth)
    }
  }), [])

  async function entrar(e) {
    e.preventDefault()
    setError('')
    const f = new FormData(e.target)
    try {
      await signInWithEmailAndPassword(auth, f.get('email'), f.get('password'))
    } catch {
      setError('No se pudo entrar. Revisa correo, contraseña y conexión.')
    }
  }

  if (user === undefined) return <p className="p-6">Cargando…</p>

  if (!user) return (
    <form onSubmit={entrar} className="mx-auto mt-24 max-w-sm space-y-3 p-6">
      <h1 className="text-3xl font-bold">Inventario</h1>
      <input name="email" type="email" required placeholder="Correo" className="campo" />
      <input name="password" type="password" required placeholder="Contraseña" className="campo" />
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button className="boton w-full">Iniciar sesión</button>
    </form>
  )

  return (
    <main className="mx-auto max-w-6xl p-4">
      <header className="mb-4 flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Inventario</h1>
        <div className="text-sm">{user.email}{' '}
          <button onClick={() => signOut(auth)} className="ml-2 underline">Cerrar sesión</button>
        </div>
      </header>
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Inventario />
        <Chat user={user} />
      </div>
    </main>
  )
}
