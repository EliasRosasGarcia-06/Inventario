import { useEffect, useState } from 'react'
import { collection, doc, increment, onSnapshot, runTransaction } from 'firebase/firestore'
import { db } from './firebase'

const vacio = { nombre: '', costo: '', venta: '', cantidad: 1 }
const pesos = (n) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n || 0)
const inversion = (i) => (i ? i.costo * i.cantidad : 0)
const ganancia = (i) => (i ? (i.venta - i.costo) * i.cantidad : 0)

// El ítem y los totales se guardan juntos, o no se guarda ninguno
function guardarItem(id, nuevo) {
  const ref = id ? doc(db, 'items', id) : doc(collection(db, 'items'))
  return runTransaction(db, async (tx) => {
    const antes = id ? (await tx.get(ref)).data() : null
    if (id && !antes) throw new Error('El ítem ya fue eliminado.')
    nuevo ? tx.set(ref, nuevo) : tx.delete(ref)
    tx.set(doc(db, 'resumen', 'totales'), {
      inversion: increment(inversion(nuevo) - inversion(antes)),
      ganancia: increment(ganancia(nuevo) - ganancia(antes)),
    }, { merge: true })
  })
}

export default function Inventario() {
  const [items, setItems] = useState([])
  const [totales, setTotales] = useState({})
  const [form, setForm] = useState(vacio)
  const [editando, setEditando] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const falla = () => setError('No se pudieron leer los datos.')
    const a = onSnapshot(collection(db, 'items'),
      (s) => setItems(s.docs.map((d) => ({ ...d.data(), id: d.id }))), falla)
    const b = onSnapshot(doc(db, 'resumen', 'totales'), (s) => setTotales(s.data() || {}), falla)
    return () => { a(); b() }
  }, [])

  async function ejecutar(id, datos) {
    setOcupado(true)
    setError('')
    try {
      await guardarItem(id, datos)
      if (datos || id === editando) limpiar()
    } catch (e) {
      setError('No se guardó: ' + e.message)
    }
    setOcupado(false)
  }
  const limpiar = () => { setForm(vacio); setEditando(null) }

  function enviar(e) {
    e.preventDefault()
    ejecutar(editando, {
      nombre: form.nombre.trim(),
      costo: Number(form.costo),
      venta: Number(form.venta),
      cantidad: Number(form.cantidad),
    })
  }

  const campo = (clave, texto, extra) => (
    <label className="text-sm">{texto}
      <input required className="campo" value={form[clave]} {...extra}
        onChange={(e) => setForm({ ...form, [clave]: e.target.value })} />
    </label>
  )
  const num = { type: 'number', min: 0, step: '0.01' }

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-2 gap-4 rounded-lg bg-teal-950 p-4 text-white">
        <p>Inversión total<strong className="block text-2xl">{pesos(totales.inversion)}</strong></p>
        <p>Ganancia potencial<strong className="block text-2xl">{pesos(totales.ganancia)}</strong></p>
      </div>

      <form onSubmit={enviar} className="grid grid-cols-2 gap-2 rounded-lg bg-white p-4 sm:grid-cols-4">
        {campo('nombre', 'Nombre')}
        {campo('costo', 'Precio de costo', num)}
        {campo('venta', 'Precio de venta', num)}
        {campo('cantidad', 'Cantidad', num)}
        <button disabled={ocupado} className="boton">{editando ? 'Guardar cambios' : 'Agregar ítem'}</button>
        {editando && <button type="button" onClick={limpiar} className="underline">Cancelar</button>}
      </form>
      {error && <p role="alert" className="text-red-700">{error}</p>}

      <ul className="divide-y divide-slate-200 rounded-lg bg-white">
        {!items.length && <li className="p-4">Agrega tu primer ítem.</li>}
        {items.map((i) => (
          <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
            <div>
              <b>{i.nombre}</b> × {i.cantidad}
              <p className="text-sm text-slate-600">Costo {pesos(i.costo)}, venta {pesos(i.venta)}</p>
            </div>
            <div className="flex gap-3 text-sm">
              <button className="underline" onClick={() => { setEditando(i.id); setForm(i) }}>Editar</button>
              <button className="text-red-700 underline" disabled={ocupado}
                onClick={() => confirm(`¿Eliminar ${i.nombre}?`) && ejecutar(i.id, null)}>Eliminar</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
