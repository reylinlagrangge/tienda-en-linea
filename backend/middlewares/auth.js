const jwt = require('jsonwebtoken')

// 401 si no hay token o es inválido
const verificarToken = (req, res, next) => {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ mensaje: 'Token no proporcionado' })
  }
  try {
    const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET)
    req.usuario = { id: decoded.id, rol: decoded.rol }
    next()
  } catch (error) {
    return res.status(401).json({ mensaje: 'Token inválido o expirado' })
  }
}

// 403 si el rol no corresponde. Uso: permitirRoles('admin')
const permitirRoles = (...roles) => (req, res, next) => {
  if (!req.usuario || !roles.includes(req.usuario.rol)) {
    return res.status(403).json({ mensaje: 'No tienes permiso para realizar esta acción' })
  }
  next()
}

module.exports = { verificarToken, permitirRoles }