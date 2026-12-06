require('dotenv').config()
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const path = require('path')

const app = express()

app.use(cors())
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))
app.use(express.json())

app.use('/auth', require('./routes/authRoutes'))
// Cada compañero agrega aquí las rutas de su área:
app.use('/productos', require('./routes/productoRoutes'))
app.use('/pedidos', require('./routes/pedidoRoutes'))
app.use('/pedidos', require('./routes/pedidoAdminRoutes'))

const PORT = process.env.PORT || 3000

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Conectado a MongoDB')
    app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`))
  })
  .catch((error) => console.error('Error al conectar con MongoDB:', error))