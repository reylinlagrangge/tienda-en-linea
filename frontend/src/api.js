export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

// Función para hablar con el backend. Lanza un Error con el mensaje del servidor.
export const peticion = async (ruta, { metodo = 'GET', body, token } = {}) => {
  const headers = {}
  // Con FormData (subida de fotos) el navegador pone el Content-Type con su boundary
  const esFormData = body instanceof FormData
  if (body && !esFormData) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers,
      body: esFormData ? body : body ? JSON.stringify(body) : undefined
    })
  } catch {
    throw new Error('No se pudo conectar con el servidor')
  }

  const datos = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(datos.mensaje || 'Ocurrió un error en la petición')
  return datos
}

// Convierte lo guardado en Mongo ("uploads/foto.png" o una URL) en una URL usable en <img>
export const urlImagen = (imagen) => {
  if (!imagen) return null
  if (/^https?:\/\//.test(imagen)) return imagen
  return `${API_URL}/${imagen.replace(/^\/+/, '')}`
}