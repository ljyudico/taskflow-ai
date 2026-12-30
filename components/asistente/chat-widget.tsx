"use client";

import { useEffect, useRef, useState } from "react";
import type { Carrito } from "@/lib/carrito/carrito";
import { leerCarrito, guardarCarrito } from "@/lib/carrito/almacen";
import { Boton } from "@/components/ui/boton";
import { Campo } from "@/components/ui/campo";
import { CLARO } from "@/lib/marca/paleta";

type Mensaje = { autor: "visitante" | "asistente"; texto: string };
type EfectoHerramienta = { tipo: "agregar_al_carrito"; paqueteId: string; cantidad: number };

/** Igual que agregarAlCarrito (H-02), pero sin necesitar el Paquete completo: el efecto ya
 * viene de una herramienta que validó existencia/disponibilidad contra el catálogo real. */
function aplicarEfecto(carrito: Carrito, efecto: EfectoHerramienta): Carrito {
  const existente = carrito.items.find((item) => item.paqueteId === efecto.paqueteId);
  if (existente) {
    return {
      items: carrito.items.map((item) =>
        item.paqueteId === efecto.paqueteId ? { ...item, cantidad: Math.min(999, item.cantidad + efecto.cantidad) } : item,
      ),
    };
  }
  return { items: [...carrito.items, { paqueteId: efecto.paqueteId, cantidad: efecto.cantidad }] };
}

/** Widget de chat del asistente (H-06): flotante, accesible por teclado y lector de pantalla. */
export function AsistenteChat() {
  const [abierto, setAbierto] = useState(false);
  const [conversacionId] = useState(() => crypto.randomUUID());
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const botonAbrirRef = useRef<HTMLButtonElement>(null);
  const campoRef = useRef<HTMLInputElement>(null);
  const ultimoEnviado = useRef<string | null>(null);
  const yaEstuvoAbierto = useRef(false);

  // botonAbrirRef solo existe en el DOM cuando !abierto (ver el return de abajo): no se puede
  // enfocar en el mismo evento que cierra el panel, hace falta esperar a que se vuelva a
  // renderizar el botón primero.
  useEffect(() => {
    if (abierto) {
      yaEstuvoAbierto.current = true;
    } else if (yaEstuvoAbierto.current) {
      botonAbrirRef.current?.focus();
    }
  }, [abierto]);

  async function enviar(textoAEnviar: string) {
    setEnviando(true);
    setError(null);
    ultimoEnviado.current = textoAEnviar;
    try {
      const respuesta = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ conversacionId, texto: textoAEnviar, carrito: leerCarrito() }),
      });
      if (!respuesta.ok) {
        throw new Error("falla");
      }
      const textoRespuesta = await respuesta.text();
      const efectos = JSON.parse(respuesta.headers.get("x-efectos") ?? "[]") as EfectoHerramienta[];
      for (const efecto of efectos) {
        if (efecto.tipo === "agregar_al_carrito") {
          guardarCarrito(aplicarEfecto(leerCarrito(), efecto));
        }
      }
      setMensajes((previos) => [...previos, { autor: "asistente", texto: textoRespuesta }]);
    } catch {
      setError("No pude enviar tu mensaje. Probá de nuevo.");
    } finally {
      setEnviando(false);
    }
  }

  function manejarEnvio(evento: React.FormEvent) {
    evento.preventDefault();
    const textoLimpio = texto.trim();
    if (!textoLimpio || enviando) {
      return;
    }
    setMensajes((previos) => [...previos, { autor: "visitante", texto: textoLimpio }]);
    setTexto("");
    void enviar(textoLimpio);
  }

  function cerrar() {
    setAbierto(false);
  }

  function manejarTeclaEnPanel(evento: React.KeyboardEvent) {
    if (evento.key === "Escape") {
      cerrar();
    }
  }

  if (!abierto) {
    return (
      <Boton
        ref={botonAbrirRef}
        className="fixed bottom-6 right-6 z-50 shadow-lg"
        onClick={() => {
          setAbierto(true);
          requestAnimationFrame(() => campoRef.current?.focus());
        }}
      >
        Abrir asistente
      </Boton>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Asistente de ventas de TaskFlow AI"
      onKeyDown={manejarTeclaEnPanel}
      className="fixed bottom-6 right-6 z-50 flex h-[32rem] w-96 max-w-[calc(100vw-3rem)] flex-col rounded-tarjeta border shadow-xl"
      style={{ background: CLARO.superficie, borderColor: CLARO.borde }}
    >
      <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: CLARO.borde }}>
        <h2 className="text-sm font-semibold">Asistente de ventas</h2>
        <Boton variante="secundario" onClick={cerrar} aria-label="Cerrar asistente">
          Cerrar
        </Boton>
      </div>

      <div role="log" aria-live="polite" className="flex-1 space-y-2 overflow-y-auto px-4 py-3 text-sm">
        {mensajes.map((mensaje, indice) => (
          <p key={indice} className={mensaje.autor === "visitante" ? "text-right" : "text-left"}>
            <span className="inline-block rounded-tarjeta px-3 py-2" style={{ background: CLARO.fondo }}>
              {mensaje.texto}
            </span>
          </p>
        ))}
        {error && (
          <div role="alert" className="flex items-center justify-between gap-2 rounded-tarjeta border border-peligro px-3 py-2 text-peligro">
            <span>{error}</span>
            <Boton
              variante="secundario"
              onClick={() => {
                if (ultimoEnviado.current) void enviar(ultimoEnviado.current);
              }}
            >
              Reintentar
            </Boton>
          </div>
        )}
      </div>

      <form onSubmit={manejarEnvio} className="flex items-end gap-2 border-t px-4 py-3" style={{ borderColor: CLARO.borde }}>
        <div className="flex-1">
          <Campo
            ref={campoRef}
            etiqueta="Escribí tu consulta"
            name="texto"
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            maxLength={300}
            disabled={enviando}
          />
        </div>
        <Boton type="submit" disabled={enviando || texto.trim().length === 0}>
          Enviar
        </Boton>
      </form>
    </div>
  );
}
