import { createContext, useContext, useState } from 'react'
import { peticion } from '../api'

const AuthContext = createContext(null)

const SIN_SESION = { token: null, usuario: null }

const tokenVigente = (token) => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return payload.exp * 1000 > Date.now()
  } catch {
    return false
  }
}

const leerSesion = () => {
  try {
    const token = localStorage.getItem('token')
    const usuario = JSON.parse(localStorage.getItem('usuario'))
    if (token && usuario && tokenVigente(token)) return { token, usuario }
  } catch {
    // si localStorage falla o está corrupto, se empieza sin sesión
  }
  localStorage.removeItem('token')
  localStorage.removeItem('usuario')
  return SIN_SESION
}

export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(leerSesion)

  const guardarSesion = ({ token, usuario }) => {
    localStorage.setItem('token', token)
    localStorage.setItem('usuario', JSON.stringify(usuario))
    setSesion({ token, usuario })
  }

  const login = async (email, password) => {
    const datos = await peticion('/auth/login', { metodo: 'POST', body: { email, password } })
    guardarSesion(datos)
  }

  const registro = async (nombre, email, password) => {
    const datos = await peticion('/auth/registro', { metodo: 'POST', body: { nombre, email, password } })
    guardarSesion(datos)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    setSesion(SIN_SESION)
  }

  const value = {
    usuario: sesion.usuario,
    token: sesion.token,
    estaLogueado: Boolean(sesion.token),
    esAdmin: sesion.usuario?.rol === 'admin',
    login,
    registro,
    logout
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)