import { HomeCarousel } from "@/components/home-carousel";
import { carouselImages } from "@/lib/shared";
import Link from "next/link";
import Image from "next/image";
import {
  Leaf,
  Armchair,
  Truck,
  HeartHandshake,
  Layers,
  MessageCircle,
  PackageCheck,
} from "lucide-react";
import { catalog, categories, settings } from "@/lib/catalog";
import { ProductCard } from "@/components/shop";
export default async function Home() {
  const [s, products, cats] = await Promise.all([
    settings(),
    catalog(),
    categories(),
  ]);
  const selection = products.toSorted(
    (a, b) => Number(b.featured) - Number(a.featured),
  );
  const descriptions: Record<string, string> = {
    sala: "Para compartir, conversar y quedarte un rato más.",
    comedor: "El lugar donde se comparten los buenos momentos.",
    dormitorio: "Tu rincón para desconectar y sentirte en casa.",
  };
  return (
    <>
      <HomeCarousel images={carouselImages(s)} />
      <section className="section home-welcome">
        <div>
          <p className="eyebrow">ESPACIOS QUE SE SIENTEN TUYOS</p>
          <h1>
            Tu casa, <em>un poco más tú.</em>
          </h1>
        </div>
        <div className="welcome-actions">
          <p>
            Encuentra esa pieza que encaja con tu espacio, con tu estilo y con
            tu día a día.
          </p>
          <div>
            <Link href="/productos" className="button">
              Explorar muebles
            </Link>
            <Link href="/contacto" className="welcome-help">
              ¿Te ayudamos a elegir?
            </Link>
          </div>
        </div>
      </section>
      <div className="value-strip">
        <div>
          <span className="service-icon">
            <Leaf size={22} />
          </span>
          <div>
            <strong>Materiales con carácter</strong>
            <span>Conoce los detalles de cada pieza</span>
          </div>
        </div>
        <div>
          <span className="service-icon">
            <Armchair size={22} />
          </span>
          <div>
            <strong>Un estilo muy tuyo</strong>
            <span>Explora muebles para cada espacio</span>
          </div>
        </div>
        <div>
          <span className="service-icon">
            <Truck size={22} />
          </span>
          <div>
            <strong>Entrega coordinada</strong>
            <span>Acordamos contigo cada detalle</span>
          </div>
        </div>
        <div>
          <span className="service-icon">
            <HeartHandshake size={22} />
          </span>
          <div>
            <strong>Personas que te acompañan</strong>
            <span>Estamos aquí para orientarte</span>
          </div>
        </div>
      </div>
      <section className="section spaces-section" id="espacios">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ENCUENTRA TU LUGAR</p>
            <h2>
              Cada espacio tiene <em>su historia.</em>
            </h2>
          </div>
          <p>
            Empieza por ese rincón
            <br />
            que quieres hacer más tuyo.
          </p>
        </div>
        <div className="category-grid">
          {cats.slice(0, 3).map((cat) => (
            <Link
              href={`/productos?categoria=${cat.slug}`}
              className="category-card"
              key={cat.id}
              prefetch={false}
            >
              <div className="category-photo">
                <Image
                  src={cat.image || "/images/room.webp"}
                  alt={`Muebles de ${cat.name.toLowerCase()}`}
                  fill
                  sizes="(max-width:600px) 92vw, (max-width:850px) 45vw, 30vw"
                />
              </div>
              <div className="category-title">
                <small>EXPLORA LA COLECCIÓN</small>
                <h3>{cat.name}</h3>
                <p>
                  {descriptions[cat.slug] ||
                    `Descubre piezas para dar vida a tu espacio.`}
                </p>
                <span className="category-explore">
                  Descubrir {cat.name.toLowerCase()}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="section collection-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">PIEZAS QUE DAN GUSTO ENCONTRAR</p>
            <h2>
              Pequeños cambios.
              <br />
              <em>Otra forma de habitar.</em>
            </h2>
          </div>
          <Link href="/productos" className="button outline">
            Ver toda la colección
          </Link>
        </div>
        <div className="product-grid">
          {selection.slice(0, 6).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        <div className="collection-bottom">
          <span>Tu próxima pieza puede estar aquí.</span>
          <Link href="/productos" className="text-link">
            Seguir explorando
          </Link>
        </div>
      </section>
      <section className="essence home-essence">
        <div className="essence-photo">
          <Image
            src="/images/room.webp"
            alt="Un hogar con luz natural, texturas cálidas y muebles de madera"
            fill
            sizes="(max-width:850px) 92vw, 48vw"
          />
          <div className="essence-photo-note">
            <Leaf size={20} />
            <span>Texturas que invitan a quedarse</span>
          </div>
        </div>
        <div className="essence-copy">
          <p className="eyebrow">MÁS QUE AMOBLAR</p>
          <h2>
            Nos gustan las casas
            <br />
            que <em>se viven.</em>
          </h2>
          <p>{s.about}</p>
          <p className="essence-friendly">
            Las sobremesas largas, tu rincón de lectura, un lugar para empezar
            algo nuevo. Pensamos en todo lo que pasa alrededor de un mueble.
          </p>
          <Link className="button outline" href="/nosotros">
            Conoce Jham-or
          </Link>
        </div>
      </section>
      <section
        className="section design-notes"
        aria-label="Te acompañamos a elegir"
      >
        <div>
          <p className="eyebrow">DE LA IDEA A TU HOGAR</p>
          <h2>
            Elegir puede ser
            <br />
            <em>mucho más sencillo.</em>
          </h2>
          <p>
            No tienes que tenerlo todo claro. Empieza por lo que te gusta;
            nosotros te acompañamos con los detalles.
          </p>
          <Link href="/contacto" className="button">
            <MessageCircle size={18} />
            Conversemos
          </Link>
        </div>
        <div className="design-note-list">
          <article>
            <span className="guide-icon">
              <Armchair size={25} />
            </span>
            <div>
              <h3>Encuentra tu pieza</h3>
              <p>
                Recorre las colecciones, revisa las medidas e imagina cómo se
                vería en tu espacio.
              </p>
            </div>
          </article>
          <article>
            <span className="guide-icon">
              <Layers size={25} />
            </span>
            <div>
              <h3>Hazla parte de tu estilo</h3>
              <p>
                Revisa los acabados y variantes disponibles, con sus
                fotografías, precios y existencias.
              </p>
            </div>
          </article>
          <article>
            <span className="guide-icon">
              <PackageCheck size={25} />
            </span>
            <div>
              <h3>Nos encargamos de coordinar</h3>
              <p>
                Elige tu mueble, crea tu cuenta y sigue tu pedido. Te
                acompañamos hasta la entrega.
              </p>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
