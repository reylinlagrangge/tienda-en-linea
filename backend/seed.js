require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const Producto = require('./models/Producto')
const Usuario = require('./models/Usuario')
const Pedido = require('./models/Pedido')

// Las imágenes viven en backend/uploads/ y se sirven con express.static
const productos = [
  {
    nombre: 'Teclado mecánico Nimbus 75%',
    descripcion: 'Teclado compacto con switches táctiles, retroiluminación suave y cable USB-C desmontable.',
    precio: 3490,
    categoria: 'Periféricos',
    stock: 15,
    imagen: 'uploads/teclado-mecanico.svg'
  },
  {
    nombre: 'Mouse inalámbrico Glide',
    descripcion: 'Mouse ergonómico de 6 botones, sensor de 4000 DPI y hasta 60 días de batería.',
    precio: 1290,
    categoria: 'Periféricos',
    stock: 32,
    imagen: 'uploads/mouse-inalambrico.svg'
  },
  {
    nombre: 'Audífonos Bluetooth Eco',
    descripcion: 'Over-ear con cancelación de ruido, micrófono integrado y 30 horas de reproducción.',
    precio: 4250,
    categoria: 'Audio',
    stock: 20,
    imagen: 'uploads/audifonos-bluetooth.svg'
  },
  {
    nombre: 'Bocina portátil Pulse',
    descripcion: 'Bocina resistente al agua con sonido de 360°, ideal para la playa o la terraza.',
    precio: 2190,
    categoria: 'Audio',
    stock: 25,
    imagen: 'uploads/bocina-portatil.svg'
  },
  {
    nombre: 'Mochila para laptop Trek 15"',
    descripcion: 'Mochila acolchada con compartimento para laptop de 15", puerto USB externo y tela repelente al agua.',
    precio: 1890,
    categoria: 'Accesorios',
    stock: 18,
    imagen: 'uploads/mochila-laptop.svg'
  },
  {
    nombre: 'Soporte de aluminio para laptop',
    descripcion: 'Soporte plegable y ajustable en altura que mejora la postura y la ventilación del equipo.',
    precio: 1150,
    categoria: 'Accesorios',
    stock: 40,
    imagen: 'uploads/soporte-laptop.svg'
  }
]

const sembrar = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('Falta MONGODB_URI. Copia backend/.env.example a backend/.env y complétalo.')
    }

    await mongoose.connect(process.env.MONGODB_URI)
    console.log('Conectado a MongoDB')

    // Se limpia todo primero para poder ejecutar el seed muchas veces sin duplicar datos
    await Producto.deleteMany({})
    await Usuario.deleteMany({})
    await Pedido.deleteMany({})

    await Producto.insertMany(productos)

    const [hashAdmin, hashCliente] = await Promise.all([
      bcrypt.hash('admin123', 10),
      bcrypt.hash('cliente123', 10)
    ])

    await Usuario.insertMany([
      { nombre: 'Administrador', email: 'admin@tienda.com', password: hashAdmin, rol: 'admin' },
      { nombre: 'Cliente de prueba', email: 'cliente@tienda.com', password: hashCliente, rol: 'cliente' }
    ])

    console.log('Seed completado correctamente:')
    console.log(`  - ${productos.length} productos creados`)
    console.log('  - Admin:   admin@tienda.com / admin123')
    console.log('  - Cliente: cliente@tienda.com / cliente123')
  } catch (error) {
    console.error('Error al ejecutar el seed:', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

sembrar()
