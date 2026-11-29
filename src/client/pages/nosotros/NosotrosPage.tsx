import { useEffect } from "react";
import { Link } from "react-router";
import { ArrowRight, Footprints, Heart, MessageCircle } from "lucide-react";

const valores = [
  {
    titulo: "Tu estilo primero",
    descripcion: "Explora modelos y marcas para encontrar las zapatillas que acompañen tu forma de vestir y moverte.",
    Icono: Footprints,
  },
  {
    titulo: "Una compra a tu medida",
    descripcion: "Consulta las tallas disponibles, guarda tus favoritos y elige con calma lo que quieres llevar.",
    Icono: Heart,
  },
  {
    titulo: "Estamos para ayudarte",
    descripcion: "Encuentra orientación sobre productos, pedidos y envíos en nuestra sección de soporte.",
    Icono: MessageCircle,
  },
];

/** Presenta UrbanStep, su propuesta y los accesos al catálogo y la sección de ayuda. */
export default function NosotrosPage() {
  // Abre la presentación desde arriba aunque la página anterior estuviera desplazada.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-[#F5F3EF]">
      <section className="bg-[#E5E0D8] px-6 py-20 lg:px-20 lg:py-28" aria-labelledby="nosotros-titulo">
        <div className="mx-auto max-w-5xl">
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#766B5D]">Sobre UrbanStep</p>
          <h1 id="nosotros-titulo" className="mt-5 text-4xl font-black text-[#393632] sm:text-6xl">
            Tu estilo, tu camino.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-[#5D554B]">
            Somos una tienda de zapatillas pensada para quienes hacen de cada paso una expresión de su personalidad.
            En UrbanStep puedes descubrir modelos para tu día a día y elegir tu próximo par a tu ritmo.
          </p>
          <Link to="/catalogo" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#393632] px-6 py-3 font-bold text-white hover:bg-[#5D554B]">
            Explorar zapatillas <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16 lg:px-10" aria-labelledby="nosotros-propuesta">
        <h2 id="nosotros-propuesta" className="text-3xl font-black">Lo que nos mueve</h2>
        <p className="mt-4 max-w-2xl leading-7 text-[#77716A]">
          Queremos que encontrar tus próximas zapatillas sea sencillo: conocer los productos, revisar tus opciones y contar con ayuda.
        </p>
        <div className="mt-9 grid gap-6 md:grid-cols-3">
          {valores.map(({ titulo, descripcion, Icono }) => (
            <article key={titulo} className="rounded-2xl border border-[#E5E0D8] bg-white p-7 shadow-sm">
              <Icono className="text-[#766B5D]" size={30} aria-hidden="true" />
              <h3 className="mt-5 text-xl font-bold">{titulo}</h3>
              <p className="mt-3 text-sm leading-7 text-[#77716A]">{descripcion}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="px-6 pb-16 lg:px-20">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 rounded-2xl bg-[#393632] p-8 text-white sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold">¿Conversamos?</h2>
            <p className="mt-3 text-sm leading-7 text-[#E5E0D8]">Visita nuestra sección de ayuda para conocer las opciones de atención.</p>
          </div>
          <Link to="/#soporte" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-[#393632] hover:bg-[#EAE6DF]">
            Contacto <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
