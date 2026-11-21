import {
  ClipboardList,
  Wallet,
  Armchair,
  Users,
  ImagePlus,
  FileText,
  Ticket,
} from "lucide-react";
import Link from "next/link";
import { adminOverview } from "@/lib/admin-data";
import { adminPage } from "@/lib/auth";
import { money, statuses } from "@/lib/shared";
export default async function Dashboard() {
  await adminPage();
  const { orders, pending, revenue, products, lowStock, customers } =
    await adminOverview();
  return (
    <>
      <div className="admin-title">
        <div>
          <p className="eyebrow">VISTA GENERAL</p>
          <h1>Resumen de tu tienda</h1>
          <p>Tu actividad, tus pedidos y las tareas que merecen atención.</p>
        </div>
        <Link
          prefetch={false}
          href="/admin/productos?edit=new"
          className="button"
        >
          + Añadir mueble
        </Link>
      </div>
      <div className="stats-grid">
        <Link
          prefetch={false}
          href="/admin/pedidos?estado=PENDING"
          className="stat"
        >
          <span className="stat-heading">
            <span className="stat-icon">
              <ClipboardList size={21} />
            </span>
            Pedidos pendientes
          </span>
          <strong>{pending}</strong>
          <small>Revisar pedidos</small>
        </Link>
        <div className="stat">
          <span className="stat-heading">
            <span className="stat-icon">
              <Wallet size={21} />
            </span>
            Ingresos registrados
          </span>
          <strong>{money(revenue)}</strong>
          <small>Pedidos marcados como pagados, sin cancelados</small>
        </div>
        <Link prefetch={false} href="/admin/productos" className="stat">
          <span className="stat-heading">
            <span className="stat-icon">
              <Armchair size={21} />
            </span>
            Muebles en catálogo
          </span>
          <strong>{products}</strong>
          <small>Gestionar colección</small>
        </Link>
        <Link prefetch={false} href="/admin/clientes" className="stat">
          <span className="stat-heading">
            <span className="stat-icon">
              <Users size={21} />
            </span>
            Clientes
          </span>
          <strong>{customers}</strong>
          <small>Cuentas registradas</small>
        </Link>
      </div>
      <div className="dashboard-grid">
        <section className="panel dashboard-orders">
          <div className="section-heading">
            <h2>Pedidos recientes</h2>
            <Link
              prefetch={false}
              href="/admin/pedidos"
              className="text-link small"
            >
              Ver todos
            </Link>
          </div>
          {orders.length ? (
            <div className="table-wrap">
              <table aria-label="Pedidos recientes">
                <thead>
                  <tr>
                    <th>Pedido</th>
                    <th>Cliente</th>
                    <th>Estado</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td data-label="Pedido">
                        <Link
                          prefetch={false}
                          href={`/admin/pedidos?edit=${o.id}`}
                        >
                          JO-{String(o.number).padStart(5, "0")}
                        </Link>
                      </td>
                      <td data-label="Cliente">{o.customerName}</td>
                      <td data-label="Estado">
                        <span className={`status ${o.status.toLowerCase()}`}>
                          {statuses[o.status]}
                        </span>
                      </td>
                      <td data-label="Total">{money(o.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="muted">Los nuevos pedidos aparecerán aquí.</p>
          )}
        </section>
        <section className="panel">
          <h2>Atención al inventario</h2>
          {lowStock.length ? (
            lowStock.map((p) => (
              <Link
                prefetch={false}
                href={`/admin/productos?edit=${p.id}`}
                className="stock-alert"
                key={p.id}
              >
                <span>{p.name}</span>
                <b>{p.stock} ud.</b>
              </Link>
            ))
          ) : (
            <p className="muted">No hay muebles con stock bajo.</p>
          )}
          <hr />
          <h3>Información de tu tienda</h3>
          <p className="muted small">
            Mantén actualizadas la portada, las fotografías, los datos de
            contacto y la cobertura de envío.
          </p>
          <Link
            prefetch={false}
            className="text-link"
            href="/admin/configuracion"
          >
            Revisar configuración
          </Link>
        </section>
      </div>
      <section className="quick-links">
        <Link prefetch={false} href="/admin/media">
          <span className="quick-action-icon">
            <ImagePlus size={24} />
          </span>
          <span>
            <strong>Biblioteca de fotografías</strong>
            <small>Sube, organiza y revisa dónde se usa cada imagen.</small>
          </span>
        </Link>
        <Link prefetch={false} href="/admin/paginas">
          <span className="quick-action-icon">
            <FileText size={24} />
          </span>
          <span>
            <strong>Páginas de la tienda</strong>
            <small>
              Actualiza tus políticas y la información para clientes.
            </small>
          </span>
        </Link>
        <Link prefetch={false} href="/admin/cupones">
          <span className="quick-action-icon">
            <Ticket size={24} />
          </span>
          <span>
            <strong>Descuentos y cupones</strong>
            <small>Gestiona tus promociones en un solo lugar.</small>
          </span>
        </Link>
      </section>
    </>
  );
}
