export type Perfil = 'consumidor' | 'comercio' | 'profeco';
export interface Producto { id: number; nombre: string; marca: string; categoria: string; presentacion: string; codigoBarras?: string }
export interface Tienda { id: number; nombre: string; direccion: string; cadena?: string; tipoEstablecimiento: string }
export interface Precio { id: number; monto: number; fechaRegistro: string; tienda: Tienda; producto: Producto }
export interface Oferta { id: number; descripcion: string; precioOferta: number; fechaInicio: string; fechaFin: string; tienda: Tienda; producto: Producto }
export interface Reporte { id: number; motivo: string; descripcion: string; fecha: string; estado: string; consumidorId: number; tiendaId: number; productoId?: number; agenteId?: number }
export interface Multa { id: number; monto: number; motivo: string; fecha: string; estado: string; tiendaId: number; reporteId?: number; agenteId?: number }
export interface Resena { id: number; consumidorId: number; tiendaId: number; puntuacion: number; comentario: string; fecha: string }
export interface Solicitud { id: number; consumidorId: number; tiendaId: number; descripcion: string; estado: string; fecha: string }
export interface ListaItem { productoId: number; cantidad: number; comprado: boolean }
export interface Preferencias { favoritosProductos: number[]; favoritosTiendas: number[]; lista: ListaItem[]; busquedas: Record<string, number> }
export interface Aviso { id: string; tipo: string; mensaje: string; fecha: string; tiendaId?: number; productoId?: number; leido: boolean }
export interface Datos { productos: Producto[]; tiendas: Tienda[]; ofertas: Oferta[]; reportes: Reporte[]; multas: Multa[]; resenas: Resena[]; solicitudes: Solicitud[]; precios: Record<number, Precio[]> }
export interface InstallPrompt extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> }

export interface Cuenta { id: number; nombre: string; correo: string; rol: 'CONSUMIDOR' | 'ADMIN_TIENDA' | 'AGENTE_PROFECO'; ubicacion?: string; puesto?: string; numeroEmpleado?: string; tiendaIds: number[] }
