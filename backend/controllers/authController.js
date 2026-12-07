const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Usuario = require('../models/Usuario')

const generarToken = (usuario) =>
  jwt.sign({ id: usuario._id, rol: usuario.rol }, process.env.JWT_SECRET, { expiresIn: '1d' })

// Nunca devolvemos la contraseña
const datosUsuario = (u) => ({ id: u._id, nombre: u.nombre, email: u.email, rol: u.rol })

const emailValido = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

const registro = async (req, res) => {
  try {
    const { nombre, email, password } = req.body

    if (typeof nombre !== 'string' || typeof email !== 'string' || typeof password !== 'string' ||
        !nombre.trim() || !email.trim() || !password) {
      return res.status(400).json({ mensaje: 'Nombre, email y contraseña son obligatorios' })
    }
    if (!emailValido(email.trim())) {
      return res.status(400).json({ mensaje: 'El email no es válido' })
    }
    if (password.length < 6) {
      return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 6 caracteres' })
    }

    const existe = await Usuario.findOne({ email: email.trim().toLowerCase() })
    if (existe) {
      return res.status(409).json({ mensaje: 'Ya existe un usuario con ese email' })
    }

    const hash = await bcrypt.hash(password, 10)
    // El rol siempre es "cliente": nunca se toma del body
    const usuario = await Usuario.create({ nombre: nombre.trim(), email, password: hash, rol: 'cliente' })

    res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      token: generarToken(usuario),
      usuario: datosUsuario(usuario)
    })
  } catch (error) {
    console.error('Error en registro:', error)
    res.status(500).json({ mensaje: 'Error al registrar el usuario' })
  }
}

const login = async (req, res) => {
  try {
    const { email, password } = req.body

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ mensaje: 'Email y contraseña son obligatorios' })
    }

    const usuario = await Usuario.findOne({ email: email.trim().toLowerCase() })
    const coincide = usuario ? await bcrypt.compare(password, usuario.password) : false

    // Mismo mensaje en ambos casos para no revelar si el email existe
    if (!coincide) {
      return res.status(401).json({ mensaje: 'Email o contraseña incorrectos' })
    }

    res.status(200).json({
      mensaje: 'Inicio de sesión exitoso',
      token: generarToken(usuario),
      usuario: datosUsuario(usuario)
    })
  } catch (error) {
    console.error('Error en login:', error)
    res.status(500).json({ mensaje: 'Error al iniciar sesión' })
  }
}

module.exports = { registro, login }