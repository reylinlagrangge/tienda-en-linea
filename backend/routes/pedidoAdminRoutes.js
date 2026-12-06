const express = require('express')
const router = express.Router()
const { listarPedidos, cambiarEstado } = require('../controllers/pedidoAdminController')
const { verificarToken, permitirRoles } = require('../middlewares/auth')

// Rutas de administración de pedidos: JWT (401) + rol admin (403)
router.get('/', verificarToken, permitirRoles('admin'), listarPedidos)
router.put('/:id/estado', verificarToken, permitirRoles('admin'), cambiarEstado)

module.exports = router