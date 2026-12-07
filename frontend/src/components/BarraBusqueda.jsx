import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import Icono from './Iconos'

// Buscador del navbar. Guarda el texto en la URL (?buscar=...) y el catálogo lo lee de ahí.
export default function BarraBusqueda() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const enUrl = params.get('buscar') || ''
  const [texto, setTexto] = useState(enUrl)

  // Si la URL cambia desde otro lado (p. ej. el botón "Todos"), se sincroniza el campo
  useEffect(() => { setTexto(enUrl) }, [enUrl])

  const cambiar = (valor) => {
    setTexto(valor)
    const nuevos = new URLSearchParams(pathname === '/' ? params : '')
    if (valor.trim()) nuevos.set('buscar', valor)
    else nuevos.delete('buscar')
    const qs = nuevos.toString()
    navigate(`/${qs ? `?${qs}` : ''}`, { replace: pathname === '/' })
  }

  return (
    <div className="busqueda" role="search">
      <Icono nombre="buscar" size={18} />
      <input
        type="search"
        placeholder="Buscar productos..."
        value={texto}
        onChange={(e) => cambiar(e.target.value)}
        aria-label="Buscar productos"
      />
    </div>
  )
}
