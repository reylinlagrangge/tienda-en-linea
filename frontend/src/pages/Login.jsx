import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const emailValido = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export default function Login() {
  const { login, estaLogueado, usuario } = useAuth()
  const ubicacion = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState('')
  const [cargando, setCargando] = useState(false)

  // Con sesión iniciada se redirige: a la página que quería ver, o según el rol
  if (estaLogueado) {
    const destino = ubicacion.state?.desde || (usuario.rol === 'admin' ? '/admin' : '/')
    return <Navigate to={destino} replace />
  }

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const enviar = async (e) => {
    e.preventDefault()
    setErrorServidor('')

    const nuevos = {}
    if (!emailValido(form.email.trim())) nuevos.email = 'Escribe un email válido'
    if (!form.password) nuevos.password = 'La contraseña es obligatoria'
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) return

    setCargando(true)
    try {
      await login(form.email.trim(), form.password)
    } catch (error) {
      setErrorServidor(error.message)
      setCargando(false)
    }
  }

  return (
    <section className="tarjeta-auth">
      <h1>Iniciar sesión</h1>
      <p className="subtitulo">Entra para ver tus pedidos y comprar.</p>

      {errorServidor && <div className="alerta-error" role="alert">{errorServidor}</div>}

      <form onSubmit={enviar} noValidate>
        <div className={`campo ${errores.email ? 'con-error' : ''}`}>
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email"
            value={form.email} onChange={cambiar} placeholder="tucorreo@ejemplo.com" />
          {errores.email && <p className="error-campo">{errores.email}</p>}
        </div>

        <div className={`campo ${errores.password ? 'con-error' : ''}`}>
          <label htmlFor="password">Contraseña</label>
          <input id="password" name="password" type="password" autoComplete="current-password"
            value={form.password} onChange={cambiar} placeholder="Tu contraseña" />
          {errores.password && <p className="error-campo">{errores.password}</p>}
        </div>

        <button className="btn btn-bloque" type="submit" disabled={cargando}>
          {cargando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      <p className="pie-auth">¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
    </section>
  )
}