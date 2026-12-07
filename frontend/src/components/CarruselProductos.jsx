import { useCallback, useEffect, useRef, useState } from 'react'
import Icono from './Iconos'
import TarjetaProducto from './TarjetaProducto'

export default function CarruselProductos({ titulo, productos }) {
  const pista = useRef(null)
  const [flechas, setFlechas] = useState({ izq: false, der: false })

  const medir = useCallback(() => {
    const el = pista.current
    if (!el) return
    setFlechas({
      izq: el.scrollLeft > 4,
      der: el.scrollLeft + el.clientWidth < el.scrollWidth - 4
    })
  }, [])

  useEffect(() => {
    medir()
    window.addEventListener('resize', medir)
    return () => window.removeEventListener('resize', medir)
  }, [medir, productos])

  const mover = (dir) =>
    pista.current?.scrollBy({ left: dir * pista.current.clientWidth * 0.8, behavior: 'smooth' })

  if (!productos.length) return null

  return (
    <section className="carrusel-prod" aria-label={titulo}>
      <h2 className="carrusel-prod-titulo">{titulo}</h2>

      <div className="carrusel-prod-marco">
        {flechas.izq && (
          <button type="button" className="prod-flecha izq" onClick={() => mover(-1)} aria-label="Anterior">
            <Icono nombre="izquierda" size={26} />
          </button>
        )}

        <ul className="carrusel-prod-pista" ref={pista} onScroll={medir}>
          {productos.map((p) => (
            <li key={p._id}><TarjetaProducto producto={p} /></li>
          ))}
        </ul>

        {flechas.der && (
          <button type="button" className="prod-flecha der" onClick={() => mover(1)} aria-label="Siguiente">
            <Icono nombre="derecha" size={26} />
          </button>
        )}
      </div>
    </section>
  )
}
