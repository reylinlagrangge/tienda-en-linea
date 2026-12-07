export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

// Función para hablar con el backend. Lanza un Error con el mensaje del servidor.
export const peticion = async (ruta, { metodo = 'GET', body, token } = {}) => {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers,
      body: body ? JSON.stringify(body) : undefined
    })
  } catch {
    throw new Error('No se pudo conectar con el servidor')
  }

  const datos = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(datos.mensaje || 'Ocurrió un error en la petición')
  return datos
}