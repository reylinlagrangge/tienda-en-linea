const mongoose = require('mongoose')
const Pedido = require('../models/Pedido')

// Los estados válidos salen del propio modelo, así siempre coinciden con él
const ESTADOS = Pedido.schema.path('estado').enumValues

// GET /pedidos (Solo admin) -> todos los pedidos, con los datos básicos del cliente
const listarPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find()
      .populate('usuario', 'nombre email')
      .sort({ createdAt: -1 })
    res.status(200).json(pedidos)
  } catch (error) {
    console.error('Error al listar pedidos:', error)
    res.status(500).json({ mensaje: 'Error al obtener los pedidos' })
  }
}

// PUT /pedidos/:id/estado (Solo admin)
const cambiarEstado = async (req, res) => {
  try {
    const { id } = req.params
    const { estado } = req.body

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ mensaje: 'ID de pedido inválido' })
    }
    if (!ESTADOS.includes(estado)) {
      return res.status(400).json({ mensaje: `Estado inválido. Valores permitidos: ${ESTADOS.join(', ')}` })
    }

    const pedido = await Pedido.findByIdAndUpdate(
      id,
      { estado },
      { new: true, runValidators: true }
    ).populate('usuario', 'nombre email')

    if (!pedido) {
      return res.status(404).json({ mensaje: 'Pedido no encontrado' })
    }

    res.status(200).json(pedido)
  } catch (error) {
    console.error('Error al cambiar el estado del pedido:', error)
    res.status(500).json({ mensaje: 'Error al actualizar el estado del pedido' })
  }
}

module.exports = { listarPedidos, cambiarEstado }