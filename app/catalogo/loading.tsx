import { Tarjeta } from "@/components/ui/tarjeta";

export default function CargandoCatalogo() {
  return (
    <main className="mx-auto max-w-5xl animate-pulse px-4 py-16">
      <div className="h-9 w-48 rounded bg-borde" />
      <div className="mt-2 h-4 w-72 rounded bg-borde" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Tarjeta key={i} className="h-48" />
        ))}
      </div>
    </main>
  );
}
