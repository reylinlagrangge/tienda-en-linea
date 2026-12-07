// Utilidades de formato y constantes compartidas por el panel de administración

export const formatearPrecio = (monto) =>
  Number(monto || 0).toLocaleString('es-DO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })

export const formatearFecha = (fechaIso) => {
  if (!fechaIso) return ''
  return new Date(fechaIso).toLocaleString('es-DO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Los estados que el admin puede asignar (deben existir en el modelo Pedido del backend)
export const ESTADOS_PRINCIPALES = ['Pendiente', 'Enviado', 'Entregado']

// Todos los estados que puede tener un pedido hoy en el modelo
export const ESTADOS_TODOS = ['Pendiente', 'Confirmado', 'Enviado', 'Entregado', 'Cancelado']

export const claseEstado = (estado) => `estado-${String(estado || '').toLowerCase()}`
