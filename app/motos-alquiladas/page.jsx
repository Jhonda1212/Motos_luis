import { getSupabaseClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";

function formatDate(value) {
  if (!value) {
    return "--";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function formatMoney(value) {
  if (value === null || value === undefined || value === "") {
    return "--";
  }

  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

function getLatestRental(rentals) {
  if (!Array.isArray(rentals) || rentals.length === 0) {
    return null;
  }

  return [...rentals].sort((firstRental, secondRental) => {
    const firstDate = new Date(
      firstRental.fecha_inicio ?? firstRental.created_at ?? 0,
    ).getTime();
    const secondDate = new Date(
      secondRental.fecha_inicio ?? secondRental.created_at ?? 0,
    ).getTime();

    return secondDate - firstDate;
  })[0];
}

function buildMotorcycleStatusRows(motos) {
  const rows = motos.map((moto) => {
    const latestRental = getLatestRental(moto.motos_alquiladas);
    const isRented = latestRental?.estado === "alquilada";

    return {
      motoId: moto.id,
      moto: `${moto.marca} ${moto.modelo}`,
      placa: moto.placa ?? "--",
      color: moto.color ?? "--",
      precioPorDia: moto.precio_por_dia,
      estado: isRented ? "Alquilada" : "Libre",
      alquiler: latestRental,
      contrato: latestRental?.contratos ?? null,
    };
  });

  return {
    rented: rows.filter((row) => row.estado === "Alquilada"),
    available: rows.filter((row) => row.estado === "Libre"),
  };
}

function StatusBadge({ rented }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        rented
          ? "bg-amber-100 text-amber-800"
          : "bg-emerald-100 text-emerald-800"
      }`}
    >
      {rented ? "Alquilada" : "Libre"}
    </span>
  );
}

function RentedTable({ rows }) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left">
          <thead className="bg-slate-100 text-sm text-slate-700">
            <tr>
              <th className="px-4 py-3 font-medium">Moto</th>
              <th className="px-4 py-3 font-medium">Placa</th>
              <th className="px-4 py-3 font-medium">Cliente</th>
              <th className="px-4 py-3 font-medium">Fecha inicio</th>
              <th className="px-4 py-3 font-medium">Fecha fin</th>
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 font-medium">Precio total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.motoId}
                className="border-t border-slate-200 hover:bg-slate-50"
              >
                <td className="px-4 py-3 align-top text-sm text-slate-800">
                  <div className="font-medium">{row.moto}</div>
                  <div className="text-slate-500">{row.color}</div>
                </td>
                <td className="px-4 py-3 align-top text-sm text-slate-700">
                  {row.placa}
                </td>
                <td className="px-4 py-3 align-top text-sm text-slate-700">
                  {row.contrato?.nombre_cliente ?? "--"}
                </td>
                <td className="px-4 py-3 align-top text-sm text-slate-700">
                  {formatDate(row.alquiler?.fecha_inicio)}
                </td>
                <td className="px-4 py-3 align-top text-sm text-slate-700">
                  {formatDate(row.alquiler?.fecha_fin)}
                </td>
                <td className="px-4 py-3 align-top text-sm text-slate-700">
                  <StatusBadge rented />
                </td>
                <td className="px-4 py-3 align-top text-sm text-slate-700">
                  {formatMoney(row.contrato?.precio_total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AvailableTable({ rows }) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left">
          <thead className="bg-slate-100 text-sm text-slate-700">
            <tr>
              <th className="px-4 py-3 font-medium">Moto</th>
              <th className="px-4 py-3 font-medium">Placa</th>
              <th className="px-4 py-3 font-medium">Color</th>
              <th className="px-4 py-3 font-medium">Precio por dia</th>
              <th className="px-4 py-3 font-medium">Estado</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.motoId}
                className="border-t border-slate-200 hover:bg-slate-50"
              >
                <td className="px-4 py-3 align-top text-sm font-medium text-slate-800">
                  {row.moto}
                </td>
                <td className="px-4 py-3 align-top text-sm text-slate-700">
                  {row.placa}
                </td>
                <td className="px-4 py-3 align-top text-sm text-slate-700">
                  {row.color}
                </td>
                <td className="px-4 py-3 align-top text-sm text-slate-700">
                  {formatMoney(row.precioPorDia)}
                </td>
                <td className="px-4 py-3 align-top text-sm text-slate-700">
                  <StatusBadge rented={false} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default async function MotosAlquiladasPage() {
  let motos = [];
  let loadError = null;

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("motos")
      .select("*, motos_alquiladas(*, contratos(*))")
      .order("created_at", { ascending: true });

    if (error) {
      loadError = error;
    } else {
      motos = data ?? [];
    }
  } catch (error) {
    loadError = error;
  }

  const { rented, available } = buildMotorcycleStatusRows(motos);

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">
            Motos alquiladas
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
            Vista conectada con la relacion entre las tablas `motos`,
            `motos_alquiladas` y `contratos` para mostrar cuales estan
            alquiladas y cuales siguen libres.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-500">Total motos</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              {motos.length}
            </p>
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-medium text-amber-700">
              Motos alquiladas
            </p>
            <p className="mt-2 text-2xl font-semibold text-amber-900">
              {rented.length}
            </p>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-sm font-medium text-emerald-700">
              Motos libres
            </p>
            <p className="mt-2 text-2xl font-semibold text-emerald-900">
              {available.length}
            </p>
          </div>
        </div>
      </div>

      {loadError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-900">
          <h2 className="text-lg font-semibold">
            No se pudo cargar el estado de las motos
          </h2>
          <p className="mt-2 text-sm leading-7">{loadError.message}</p>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-slate-900">
                Actualmente alquiladas
              </h2>
              <span className="rounded-md bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700">
                {rented.length} {rented.length === 1 ? "moto" : "motos"}
              </span>
            </div>

            {rented.length === 0 ? (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center">
                <p className="text-sm leading-7 text-slate-600">
                  Ahora mismo no hay motos marcadas como alquiladas.
                </p>
              </div>
            ) : (
              <RentedTable rows={rented} />
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-slate-900">
                Motos libres
              </h2>
              <span className="rounded-md bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700">
                {available.length} {available.length === 1 ? "moto" : "motos"}
              </span>
            </div>

            {available.length === 0 ? (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center">
                <p className="text-sm leading-7 text-slate-600">
                  Todas las motos aparecen ocupadas en este momento.
                </p>
              </div>
            ) : (
              <AvailableTable rows={available} />
            )}
          </div>
        </>
      )}
    </section>
  );
}
