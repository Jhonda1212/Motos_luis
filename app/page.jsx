import Link from "next/link";

export default function Home() {
  return (
    <section className="space-y-6">
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold text-slate-900">
          Gestiona tus motos de forma sencilla
        </h1>
        <p className="max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
          Ya tienes preparada la navegacion principal. La seccion de motos se
          conecta con Supabase para mostrar todos los registros de tu base de
          datos en una tabla clara.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/motos"
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Ver motos
          </Link>
          <Link
            href="/motos-alquiladas"
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Proxima seccion
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-medium text-slate-500">Estado actual</p>
          <p className="mt-2 text-xl font-semibold text-slate-900">2 rutas</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-medium text-slate-500">Base de datos</p>
          <p className="mt-2 text-sm leading-7 text-slate-700">
            La vista de motos usa tu conexion de Supabase y muestra todos los
            datos de la tabla `motos`.
          </p>
        </div>
      </div>
    </section>
  );
}
