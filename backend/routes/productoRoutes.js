const express = require('express')
const router = express.Router()
const {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
} = require('../controllers/productoController')
const { verificarToken, permitirRoles } = require('../middlewares/auth')
const { subirImagen } = require('../middlewares/upload')

router.get('/', listarProductos)
router.get('/:id', obtenerProducto)
router.post('/', verificarToken, permitirRoles('admin'), subirImagen, crearProducto)
router.put('/:id', verificarToken, permitirRoles('admin'), subirImagen, actualizarProducto)
router.delete('/:id', verificarToken, permitirRoles('admin'), eliminarProducto)

module.exports = router