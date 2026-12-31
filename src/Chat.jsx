import { useEffect, useRef, useState } from 'react'
import { addDoc, collection, limit, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore'
import { db } from './firebase'

export default function Chat({ user }) {
  const [mensajes, setMensajes] = useState([])
  const [texto, setTexto] = useState('')
  const [error, setError] = useState('')
  const fin = useRef(null)

  useEffect(() => onSnapshot(
    query(collection(db, 'mensajes'), orderBy('creado', 'desc'), limit(100)),
    (s) => setMensajes(s.docs.map((d) => ({ ...d.data(), id: d.id })).reverse()),
    () => setError('No se pudo cargar el chat.')), [])

  useEffect(() => { fin.current?.scrollIntoView({ block: 'nearest' }) }, [mensajes])

  async function enviar(e) {
    e.preventDefault()
    const t = texto.trim()
    if (!t) return
    setTexto('')
    setError('')
    try {
      await addDoc(collection(db, 'mensajes'),
        { texto: t, uid: user.uid, email: user.email, creado: serverTimestamp() })
    } catch {
      setTexto(t)
      setError('No se envió el mensaje.')
    }
  }

  return (
    <aside className="flex h-[32rem] flex-col rounded-lg bg-white p-3">
      <h2 className="font-bold">Chat</h2>
      <div className="flex-1 space-y-2 overflow-y-auto py-2">
        {mensajes.map((m) => (
          <div key={m.id} className={`max-w-[85%] break-words rounded-lg p-2 ${m.uid === user.uid ? 'ml-auto bg-teal-100' : 'bg-slate-100'}`}>
            <p className="text-xs text-slate-600">{m.email.split('@')[0]}</p>
            {m.texto}
          </div>
        ))}
        <div ref={fin} />
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <form onSubmit={enviar} className="flex gap-2">
        <input className="campo" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escribe un mensaje" />
        <button className="boton">Enviar</button>
      </form>
    </aside>
  )
}
