const multer = require('multer')
const path = require('path')
const fs = require('fs')

const carpetaUploads = path.join(__dirname, '..', 'uploads')

if (!fs.existsSync(carpetaUploads)) {
  fs.mkdirSync(carpetaUploads, { recursive: true })
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, carpetaUploads)
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase()
    const nombreUnico = `${Date.now()}-${Math.round(Math.random() * 1e6)}${extension}`
    cb(null, nombreUnico)
  }
})

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true)
  } else {
    cb(new Error('Solo se permiten archivos de imagen'))
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
})

const subirImagen = (req, res, next) => {
  upload.single('imagen')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ mensaje: err.message || 'Error al subir la imagen' })
    }
    next()
  })
}

module.exports = { subirImagen }