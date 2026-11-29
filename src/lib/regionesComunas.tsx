/** Catálogo local de Chile: permite elegir direcciones sin depender de servicios externos. */
export interface RegionComunas {
  nombre: string;
  comunas: readonly string[];
}

// Nombres contrastados con https://github.com/vicentezaror/regiones-chile; incluye las 16 regiones y 346 comunas.
export const regionesComunas: readonly RegionComunas[] = [
  { nombre: "Arica y Parinacota", comunas: ["Arica", "Camarones", "General Lagos", "Putre"] },
  { nombre: "Tarapacá", comunas: ["Alto Hospicio", "Camiña", "Colchane", "Huara", "Iquique", "Pica", "Pozo Almonte"] },
  { nombre: "Antofagasta", comunas: ["Antofagasta", "Calama", "María Elena", "Mejillones", "Ollagüe", "San Pedro de Atacama", "Sierra Gorda", "Taltal", "Tocopilla"] },
  { nombre: "Atacama", comunas: ["Alto del Carmen", "Caldera", "Chañaral", "Copiapó", "Diego de Almagro", "Freirina", "Huasco", "Tierra Amarilla", "Vallenar"] },
  { nombre: "Coquimbo", comunas: ["Andacollo", "Canela", "Combarbalá", "Coquimbo", "Illapel", "La Higuera", "La Serena", "Los Vilos", "Monte Patria", "Ovalle", "Paihuano", "Punitaqui", "Río Hurtado", "Salamanca", "Vicuña"] },
  { nombre: "Valparaíso", comunas: [
    "Algarrobo", "Cabildo", "Calle Larga", "Cartagena", "Casablanca", "Catemu", "Concón", "El Quisco", "El Tabo",
    "Hijuelas", "Isla de Pascua", "Juan Fernández", "La Calera", "La Cruz", "La Ligua", "Limache", "Llay-Llay",
    "Los Andes", "Nogales", "Olmué", "Panquehue", "Papudo", "Petorca", "Puchuncaví", "Putaendo", "Quillota",
    "Quilpué", "Quintero", "Rinconada", "San Antonio", "San Esteban", "San Felipe", "Santa María", "Santo Domingo",
    "Valparaíso", "Villa Alemana", "Viña del Mar", "Zapallar",
  ] },
  { nombre: "Metropolitana de Santiago", comunas: [
    "Alhué", "Buin", "Calera de Tango", "Cerrillos", "Cerro Navia", "Colina", "Conchalí", "Curacaví", "El Bosque",
    "El Monte", "Estación Central", "Huechuraba", "Independencia", "Isla de Maipo", "La Cisterna", "La Florida",
    "La Granja", "La Pintana", "La Reina", "Lampa", "Las Condes", "Lo Barnechea", "Lo Espejo", "Lo Prado", "Macul",
    "Maipú", "María Pinto", "Melipilla", "Ñuñoa", "Padre Hurtado", "Paine", "Pedro Aguirre Cerda", "Peñaflor",
    "Peñalolén", "Pirque", "Providencia", "Pudahuel", "Puente Alto", "Quilicura", "Quinta Normal", "Recoleta",
    "Renca", "San Bernardo", "San Joaquín", "San José de Maipo", "San Miguel", "San Pedro", "San Ramón", "Santiago",
    "Talagante", "Tiltil", "Vitacura",
  ] },
  { nombre: "O'Higgins", comunas: [
    "Chépica", "Chimbarongo", "Codegua", "Coinco", "Coltauco", "Doñihue", "Graneros", "La Estrella", "Las Cabras",
    "Litueche", "Lolol", "Machalí", "Malloa", "Marchihue", "Mostazal", "Nancagua", "Navidad", "Olivar", "Palmilla",
    "Paredones", "Peralillo", "Peumo", "Pichidegua", "Pichilemu", "Placilla", "Pumanque", "Quinta de Tilcoco",
    "Rancagua", "Rengo", "Requínoa", "San Fernando", "San Vicente de Tagua Tagua", "Santa Cruz",
  ] },
  { nombre: "Maule", comunas: [
    "Cauquenes", "Chanco", "Colbún", "Constitución", "Curepto", "Curicó", "Empedrado", "Hualañé", "Licantén",
    "Linares", "Longaví", "Maule", "Molina", "Parral", "Pelarco", "Pelluhue", "Pencahue", "Rauco", "Retiro",
    "Romeral", "Río Claro", "Sagrada Familia", "San Clemente", "San Javier", "San Rafael", "Talca", "Teno",
    "Vichuquén", "Villa Alegre", "Yerbas Buenas",
  ] },
  { nombre: "Ñuble", comunas: [
    "Bulnes", "Chillán", "Chillán Viejo", "Cobquecura", "Coelemu", "Coihueco", "El Carmen", "Ninhue", "Ñiquén",
    "Pemuco", "Pinto", "Portezuelo", "Quillón", "Quirihue", "Ránquil", "San Carlos", "San Fabián", "San Ignacio",
    "San Nicolás", "Trehuaco", "Yungay",
  ] },
  { nombre: "Biobío", comunas: [
    "Alto Biobío", "Antuco", "Arauco", "Cabrero", "Cañete", "Chiguayante", "Concepción", "Contulmo", "Coronel",
    "Curanilahue", "Florida", "Hualpén", "Hualqui", "Laja", "Lebu", "Los Álamos", "Los Ángeles", "Lota", "Mulchén",
    "Nacimiento", "Negrete", "Penco", "Quilaco", "Quilleco", "San Pedro de la Paz", "San Rosendo", "Santa Bárbara",
    "Santa Juana", "Talcahuano", "Tirúa", "Tomé", "Tucapel", "Yumbel",
  ] },
  { nombre: "La Araucanía", comunas: [
    "Angol", "Carahue", "Cholchol", "Collipulli", "Cunco", "Curacautín", "Curarrehue", "Ercilla", "Freire",
    "Galvarino", "Gorbea", "Lautaro", "Loncoche", "Lonquimay", "Los Sauces", "Lumaco", "Melipeuco",
    "Nueva Imperial", "Padre Las Casas", "Perquenco", "Pitrufquén", "Pucón", "Purén", "Renaico", "Saavedra",
    "Temuco", "Teodoro Schmidt", "Toltén", "Traiguén", "Victoria", "Vilcún", "Villarrica",
  ] },
  { nombre: "Los Ríos", comunas: ["Corral", "Futrono", "La Unión", "Lago Ranco", "Lanco", "Los Lagos", "Máfil", "Mariquina", "Paillaco", "Panguipulli", "Río Bueno", "Valdivia"] },
  { nombre: "Los Lagos", comunas: [
    "Ancud", "Calbuco", "Castro", "Chaitén", "Chonchi", "Cochamó", "Curaco de Vélez", "Dalcahue", "Fresia",
    "Frutillar", "Futaleufú", "Hualaihué", "Llanquihue", "Los Muermos", "Maullín", "Osorno", "Palena",
    "Puerto Montt", "Puerto Octay", "Puerto Varas", "Puqueldón", "Purranque", "Puyehue", "Queilén", "Quellón",
    "Quemchi", "Quinchao", "Río Negro", "San Juan de la Costa", "San Pablo",
  ] },
  { nombre: "Aysén", comunas: ["Aysén", "Chile Chico", "Cisnes", "Cochrane", "Coyhaique", "Guaitecas", "Lago Verde", "O'Higgins", "Río Ibáñez", "Tortel"] },
  { nombre: "Magallanes y de la Antártica Chilena", comunas: ["Antártica", "Cabo de Hornos", "Laguna Blanca", "Natales", "Porvenir", "Primavera", "Punta Arenas", "Río Verde", "San Gregorio", "Timaukel", "Torres del Paine"] },
];

/** Compara nombres guardados ignorando tildes, mayúsculas y espacios adicionales. */
function normalizar(valor: string): string {
  return valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/\s+/g, " ");
}

/** Mantiene el nombre de Aysén compatible con las restricciones actuales del servicio de envíos. */
export function valorRegion(region: RegionComunas): string {
  return region.nombre === "Aysén" ? "Aysen" : region.nombre;
}

/** Encuentra una región aunque la dirección antigua utilice su nombre largo. */
export function buscarRegion(valor: string): RegionComunas | undefined {
  const nombre = normalizar(valor).replace(/^region\s+(?:(?:de|del)\s+)?/, "");
  const alias: Record<string, string> = {
    metropolitana: "Metropolitana de Santiago",
    "libertador general bernardo o'higgins": "O'Higgins",
    "del libertador general bernardo o'higgins": "O'Higgins",
    "aysen del general carlos ibanez del campo": "Aysén",
    "aisen del general carlos ibanez del campo": "Aysén",
    magallanes: "Magallanes y de la Antártica Chilena",
  };
  const buscado = normalizar(alias[nombre] ?? nombre);
  return regionesComunas.find(region => normalizar(region.nombre) === buscado);
}

/** Recupera una ubicación guardada válida; las combinaciones desconocidas requieren una nueva selección. */
export function normalizarUbicacion(region: string, comuna: string): { region: string; comuna: string } {
  const encontrada = buscarRegion(region);
  return {
    region: encontrada ? valorRegion(encontrada) : "",
    comuna: encontrada?.comunas.find(nombre => normalizar(nombre) === normalizar(comuna)) ?? "",
  };
}
