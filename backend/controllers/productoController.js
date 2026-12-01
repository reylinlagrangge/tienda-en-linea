const mongoose = require('mongoose')
const Producto = require('../models/Producto')

const escaparRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// GET /productos?buscar=...&categoria=...
const listarProductos = async (req, res) => {
  try {
    const { buscar, categoria } = req.query
    const filtro = {}

    if (buscar && buscar.trim() !== '') {
      filtro.nombre = { $regex: escaparRegex(buscar.trim()), $options: 'i' }
    }

    if (categoria && categoria.trim() !== '') {
      filtro.categoria = { $regex: `^${escaparRegex(categoria.trim())}$`, $options: 'i' }
    }

    const productos = await Producto.find(filtro).sort({ fechaCreacion: -1 })
    res.status(200).json(productos)
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener los productos' })
  }
}

// GET /productos/:id
const obtenerProducto = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ mensaje: 'ID de producto inválido' })
    }

    const producto = await Producto.findById(id)
    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }

    res.status(200).json(producto)
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener el producto' })
  }
}

// POST /productos (Solo admin)
const crearProducto = async (req, res) => {
  try {
    const { nombre, descripcion, precio, categoria, stock } = req.body
    const imagen = req.file ? `uploads/${req.file.filename}` : req.body.imagen

    if (!imagen) {
      return res.status(400).json({ mensaje: 'La imagen del producto es obligatoria' })
    }

    const nuevoProducto = await Producto.create({
      nombre,
      descripcion,
      precio: Number(precio),
      categoria,
      stock: Number(stock),
      imagen
    })

    res.status(201).json(nuevoProducto)
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      const primerMensaje = error.errors
        ? Object.values(error.errors)[0].message
        : 'Datos del producto inválidos'
      return res.status(400).json({ mensaje: primerMensaje })
    }
    res.status(500).json({ mensaje: 'Error al crear el producto' })
  }
}

// PUT /productos/:id (Solo admin)
const actualizarProducto = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ mensaje: 'ID de producto inválido' })
    }

    const datosActualizar = {}
    const { nombre, descripcion, precio, categoria, stock } = req.body

    if (nombre !== undefined) datosActualizar.nombre = nombre
    if (descripcion !== undefined) datosActualizar.descripcion = descripcion
    if (precio !== undefined) datosActualizar.precio = Number(precio)
    if (categoria !== undefined) datosActualizar.categoria = categoria
    if (stock !== undefined) datosActualizar.stock = Number(stock)

    if (req.file) {
      datosActualizar.imagen = `uploads/${req.file.filename}`
    } else if (req.body.imagen !== undefined && req.body.imagen.trim() !== '') {
      datosActualizar.imagen = req.body.imagen.trim()
    }

    const productoActualizado = await Producto.findByIdAndUpdate(
      id,
      datosActualizar,
      { new: true, runValidators: true }
    )

    if (!productoActualizado) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }

    res.status(200).json(productoActualizado)
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      const primerMensaje = error.errors
        ? Object.values(error.errors)[0].message
        : 'Datos del producto inválidos'
      return res.status(400).json({ mensaje: primerMensaje })
    }
    res.status(500).json({ mensaje: 'Error al actualizar el producto' })
  }
}

// DELETE /productos/:id (Solo admin)
const eliminarProducto = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ mensaje: 'ID de producto inválido' })
    }

    const productoEliminado = await Producto.findByIdAndDelete(id)
    if (!productoEliminado) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }

    res.status(200).json({ mensaje: 'Producto eliminado correctamente' })
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar el producto' })
  }
}

module.exports = {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
}