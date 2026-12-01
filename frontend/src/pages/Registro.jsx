import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const emailValido = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export default function Registro() {
  const { registro, estaLogueado } = useAuth()
  const [form, setForm] = useState({ nombre: '', email: '', password: '', confirmar: '' })
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState('')
  const [cargando, setCargando] = useState(false)

  if (estaLogueado) return <Navigate to="/" replace />

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const enviar = async (e) => {
    e.preventDefault()
    setErrorServidor('')

    const nuevos = {}
    if (!form.nombre.trim()) nuevos.nombre = 'El nombre es obligatorio'
    if (!emailValido(form.email.trim())) nuevos.email = 'Escribe un email válido'
    if (form.password.length < 6) nuevos.password = 'La contraseña debe tener al menos 6 caracteres'
    if (form.confirmar !== form.password) nuevos.confirmar = 'Las contraseñas no coinciden'
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) return

    setCargando(true)
    try {
      await registro(form.nombre.trim(), form.email.trim(), form.password)
    } catch (error) {
      setErrorServidor(error.message)
      setCargando(false)
    }
  }

  return (
    <section className="tarjeta-auth">
      <h1>Crear cuenta</h1>
      <p className="subtitulo">Regístrate para hacer tus pedidos.</p>

      {errorServidor && <div className="alerta-error" role="alert">{errorServidor}</div>}

      <form onSubmit={enviar} noValidate>
        <div className={`campo ${errores.nombre ? 'con-error' : ''}`}>
          <label htmlFor="nombre">Nombre</label>
          <input id="nombre" name="nombre" type="text" autoComplete="name"
            value={form.nombre} onChange={cambiar} placeholder="Tu nombre" />
          {errores.nombre && <p className="error-campo">{errores.nombre}</p>}
        </div>

        <div className={`campo ${errores.email ? 'con-error' : ''}`}>
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email"
            value={form.email} onChange={cambiar} placeholder="tucorreo@ejemplo.com" />
          {errores.email && <p className="error-campo">{errores.email}</p>}
        </div>

        <div className={`campo ${errores.password ? 'con-error' : ''}`}>
          <label htmlFor="password">Contraseña</label>
          <input id="password" name="password" type="password" autoComplete="new-password"
            value={form.password} onChange={cambiar} placeholder="Mínimo 6 caracteres" />
          {errores.password && <p className="error-campo">{errores.password}</p>}
        </div>

        <div className={`campo ${errores.confirmar ? 'con-error' : ''}`}>
          <label htmlFor="confirmar">Confirmar contraseña</label>
          <input id="confirmar" name="confirmar" type="password" autoComplete="new-password"
            value={form.confirmar} onChange={cambiar} placeholder="Repite la contraseña" />
          {errores.confirmar && <p className="error-campo">{errores.confirmar}</p>}
        </div>

        <button className="btn btn-bloque" type="submit" disabled={cargando}>
          {cargando ? 'Creando cuenta...' : 'Registrarme'}
        </button>
      </form>

      <p className="pie-auth">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
    </section>
  )
}