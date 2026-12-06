// Las 10 categorías de la tienda. "icono" corresponde a una clave de components/Iconos.jsx
export const CATEGORIAS = [
  { nombre: 'Periféricos', icono: 'perifericos' },
  { nombre: 'Audio', icono: 'audio' },
  { nombre: 'Accesorios', icono: 'accesorios' },
  { nombre: 'Computadoras', icono: 'computadoras' },
  { nombre: 'Celulares', icono: 'celulares' },
  { nombre: 'Almacenamiento', icono: 'almacenamiento' },
  { nombre: 'Redes', icono: 'redes' },
  { nombre: 'Gaming', icono: 'gaming' },
  { nombre: 'Cámaras', icono: 'camaras' },
  { nombre: 'Hogar inteligente', icono: 'hogar' }
]

export const igualCat = (a, b) =>
  String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase()

export const iconoDeCategoria = (nombre) =>
  CATEGORIAS.find((c) => igualCat(c.nombre, nombre))?.icono || 'etiqueta'
