import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

function formatCellValue(value) {
  if (value === null || value === undefined || value === "") {
    return "--";
  }

  if (typeof value === "boolean") {
    return value ? "Si" : "No";
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}

function formatHeader(key) {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default async function MotosPage() {
  const { data, error } = await supabase
    .from("motos")
    .select("*")
    .order("id", { ascending: true });

  const rows = data ?? [];
  const columns = rows.length > 0 ? Object.keys(rows[0]) : [];

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">
            Motos registradas
          </h1>
          <p className="mt-2 text-sm leading-7 text-slate-600">
            Vista conectada con Supabase para consultar todos los datos de la
            tabla `motos`.
          </p>
        </div>
        <div className="inline-flex w-fit rounded-md bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700">
          {rows.length} {rows.length === 1 ? "registro" : "registros"}
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-900">
          <h2 className="text-lg font-semibold">No se pudieron cargar las motos</h2>
          <p className="mt-2 text-sm leading-7">{error.message}</p>
          <p className="mt-2 text-sm leading-7">
            He asumido que la tabla se llama `motos`. Si en Supabase tiene otro
            nombre, la cambio en un momento.
          </p>
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center">
          <h2 className="text-xl font-semibold text-slate-900">
            No hay motos para mostrar
          </h2>
          <p className="mt-2 text-sm leading-7 text-slate-600">
            La conexion funciona, pero la tabla `motos` no devolvio registros.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-slate-200">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left">
              <thead className="bg-slate-100 text-sm text-slate-700">
                <tr>
                  {columns.map((column) => (
                    <th key={column} className="px-4 py-3 font-medium">
                      {formatHeader(column)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr
                    key={row.id ?? `moto-${index}`}
                    className="border-t border-slate-200 hover:bg-slate-50"
                  >
                    {columns.map((column) => (
                      <td
                        key={`${row.id ?? index}-${column}`}
                        className="max-w-xs px-4 py-3 align-top text-sm leading-6 text-slate-700"
                      >
                        {formatCellValue(row[column])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
