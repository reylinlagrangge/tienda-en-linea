import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Sin sesión -> login. Con rol incorrecto -> inicio.
export default function RutaProtegida({ roles }) {
  const { estaLogueado, usuario } = useAuth()
  const ubicacion = useLocation()

  if (!estaLogueado) {
    return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />
  }
  if (roles && !roles.includes(usuario.rol)) {
    return <Navigate to="/" replace />
  }
  return <Outlet />
}