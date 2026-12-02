import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCarrito } from '../context/CarritoContext'
import BotonTema from './BotonTema'

export default function Navbar() {
  const { usuario, estaLogueado, esAdmin, logout } = useAuth()
  const { abrirCarrito } = useCarrito()
  const navigate = useNavigate()

  const salir = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="navbar">
      <div className="navbar-interior">
        <Link to="/" className="logo">stackshop<span>.</span></Link>

        <nav className="navbar-links">
          <NavLink to="/" end>Catálogo</NavLink>
          {estaLogueado && !esAdmin && <NavLink to="/mis-pedidos">Mis pedidos</NavLink>}
          {esAdmin && <NavLink to="/admin">Panel admin</NavLink>}
        </nav>

        <div className="navbar-sesion">
          <BotonTema />
          {estaLogueado ? (
            <>
              <span className="saludo">Hola, {usuario.nombre}</span>
              <button type="button" className="btn btn-claro" onClick={abrirCarrito}>
                Carrito
              </button>
              <button className="btn btn-claro" onClick={salir}>Cerrar sesión</button>
            </>
          ) : (
            <>
              <Link className="btn btn-claro" to="/login">Iniciar sesión</Link>
              <Link className="btn" to="/registro">Registrarse</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}