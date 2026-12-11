'use client';

import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { LuCheck } from 'react-icons/lu';
import { Captura } from '@/components/landing/Captura';
import { ICONOS_FUNCIONALIDADES } from '@/components/landing/iconos';
import type { FuncionalidadIcono } from '@/content/site';

export interface PasoScroll {
  titulo: string;
  texto: string;
  puntos?: readonly string[];
  icono?: FuncionalidadIcono;
  imagen: { src: string; alt: string };
}

function suscribirPreferenciaReducida(alCambiar: () => void) {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  media.addEventListener('change', alCambiar);

  return () => media.removeEventListener('change', alCambiar);
}

function obtenerPreferenciaReducida() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function obtenerPreferenciaReducidaServidor() {
  return false;
}

interface ScrollTimelineProps {
  pasos: readonly PasoScroll[];
  textoNoDisponible: string;
}

function Puntos({
  puntos,
  atenuado = false,
}: {
  puntos?: readonly string[];
  atenuado?: boolean;
}) {
  if (!puntos?.length) return null;

  return (
    <ul className="mt-4 grid gap-2.5">
      {puntos.map((punto) => (
        <li
          key={punto}
          className={`flex items-start gap-3 text-sm leading-6 ${
            atenuado ? 'text-stone-500' : 'text-stone-600'
          }`}
        >
          <span
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ring-1 ${
              atenuado
                ? 'bg-stone-50 text-stone-400 ring-stone-200'
                : 'bg-orange-50 text-orange-700 ring-orange-100'
            }`}
          >
            <LuCheck aria-hidden="true" size={12} />
          </span>
          {punto}
        </li>
      ))}
    </ul>
  );
}

function TimelineEscritorio({ pasos, textoNoDisponible }: ScrollTimelineProps) {
  const listaRef = useRef<HTMLDivElement>(null);
  const [activo, setActivo] = useState(0);
  const { scrollYProgress } = useScroll({
    target: listaRef,
    offset: ['start 62%', 'end 62%'],
  });
  const progreso = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.3,
  });
  const inclinacion = useTransform(progreso, [0, 1], [0.7, -0.7]);

  useEffect(() => {
    const lista = listaRef.current;
    if (!lista) return;

    const nodos = Array.from(
      lista.querySelectorAll<HTMLElement>('[data-paso]'),
    );
    if (nodos.length === 0) return;

    const observador = new IntersectionObserver(
      (entradas) => {
        const visibles = entradas.filter((entrada) => entrada.isIntersecting);
        if (visibles.length === 0) return;

        const elegida = visibles.reduce((mejor, entrada) =>
          entrada.intersectionRatio > mejor.intersectionRatio ? entrada : mejor,
        );
        const indice = Number((elegida.target as HTMLElement).dataset.paso);

        if (Number.isFinite(indice)) setActivo(indice);
      },
      { rootMargin: '-44% 0px -44% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] },
    );

    nodos.forEach((nodo) => observador.observe(nodo));

    return () => observador.disconnect();
  }, [pasos.length]);

  return (
    <div className="hidden lg:grid lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-16">
      <div ref={listaRef} className="relative">
        <div
          aria-hidden="true"
          className="absolute bottom-6 left-[22px] top-6 w-px bg-stone-200"
        />
        <motion.div
          aria-hidden="true"
          style={{ scaleY: progreso, transformOrigin: 'top' }}
          className="absolute bottom-6 left-[22px] top-6 w-px bg-orange-600"
        />

        <ol className="space-y-16">
          {pasos.map((paso, indice) => {
            const Icono = paso.icono
              ? ICONOS_FUNCIONALIDADES[paso.icono]
              : null;
            const estado =
              indice < activo
                ? 'completado'
                : indice === activo
                  ? 'activo'
                  : 'pendiente';
            const atenuado = estado === 'pendiente';

            return (
              <li
                key={paso.titulo}
                data-paso={indice}
                className="relative pl-16"
              >
                <span
                  className={`absolute left-0 top-0 z-10 flex h-11 w-11 items-center justify-center rounded-full font-heading text-sm font-bold transition-all duration-300 ${
                    estado === 'activo'
                      ? 'scale-110 bg-orange-700 text-white shadow-lg shadow-orange-900/20 ring-4 ring-orange-100'
                      : estado === 'completado'
                        ? 'bg-orange-700 text-white ring-2 ring-orange-100'
                        : 'border border-stone-200 bg-white text-stone-400'
                  }`}
                >
                  {estado === 'completado' ? (
                    <LuCheck aria-hidden="true" size={16} />
                  ) : (
                    String(indice + 1).padStart(2, '0')
                  )}
                </span>

                <div className="transition-colors duration-300">
                  <div className="flex items-center gap-2">
                    {Icono && (
                      <Icono
                        aria-hidden="true"
                        size={16}
                        className={
                          atenuado ? 'text-stone-400' : 'text-orange-700'
                        }
                      />
                    )}
                    <h3
                      className={`font-heading text-xl font-semibold tracking-tight transition-colors duration-300 ${
                        estado === 'activo'
                          ? 'text-orange-800'
                          : estado === 'completado'
                            ? 'text-stone-700'
                            : 'text-stone-500'
                      }`}
                    >
                      {paso.titulo}
                    </h3>
                  </div>
                  <p
                    className={`mt-2 text-sm leading-6 transition-colors duration-300 ${
                      atenuado ? 'text-stone-500' : 'text-stone-600'
                    }`}
                  >
                    {paso.texto}
                  </p>
                  <Puntos puntos={paso.puntos} atenuado={atenuado} />
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="relative">
        <div className="sticky top-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-linear-to-br from-orange-200/60 via-amber-100/40 to-transparent blur-2xl"
          />
          <motion.div style={{ rotate: inclinacion }} className="relative">
            {pasos.map((paso, indice) => {
              const visible = indice === activo;

              return (
                <motion.div
                  key={paso.titulo}
                  initial={false}
                  animate={{
                    opacity: visible ? 1 : 0,
                    y: visible ? 0 : 12,
                    scale: visible ? 1 : 0.985,
                  }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  style={{ zIndex: visible ? 10 : 0 }}
                  className={indice === 0 ? 'relative' : 'absolute inset-0'}
                  aria-hidden={!visible}
                  inert={!visible}
                >
                  <Captura
                    {...paso.imagen}
                    marco="navegador"
                    textoNoDisponible={textoNoDisponible}
                    prioridad={indice < 2}
                    className="w-full"
                  />
                </motion.div>
              );
            })}
          </motion.div>

          <div className="mt-4 flex items-center justify-end gap-3">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-orange-600"
            />
            <span className="font-heading text-xs font-semibold tabular-nums tracking-[0.16em] text-stone-500">
              {activo + 1} / {pasos.length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function TimelineCelular({ pasos, textoNoDisponible }: ScrollTimelineProps) {
  const listaRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: listaRef,
    offset: ['start 72%', 'end 72%'],
  });
  const progreso = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.3,
  });

  return (
    <div ref={listaRef} className="relative lg:hidden">
      <div
        aria-hidden="true"
        className="absolute bottom-6 left-[22px] top-6 w-px bg-stone-200"
      />
      <motion.div
        aria-hidden="true"
        style={{ scaleY: progreso, transformOrigin: 'top' }}
        className="absolute bottom-6 left-[22px] top-6 w-px bg-orange-600"
      />

      <ol className="space-y-12">
        {pasos.map((paso, indice) => {
          const Icono = paso.icono
            ? ICONOS_FUNCIONALIDADES[paso.icono]
            : null;

          return (
            <motion.li
              key={paso.titulo}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.15, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative pl-16"
            >
              <span className="absolute left-0 top-0 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-orange-700 font-heading text-sm font-bold text-white shadow-lg shadow-orange-900/20 ring-4 ring-[#faf7f2]">
                {String(indice + 1).padStart(2, '0')}
              </span>

              <div className="flex items-center gap-2">
                {Icono && (
                  <Icono
                    aria-hidden="true"
                    size={16}
                    className="text-orange-700"
                  />
                )}
                <h3 className="font-heading text-lg font-semibold tracking-tight text-stone-950">
                  {paso.titulo}
                </h3>
              </div>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                {paso.texto}
              </p>
              <Puntos puntos={paso.puntos} />

              <div className="mt-5 max-w-[15rem]">
                <Captura
                  {...paso.imagen}
                  marco="telefono"
                  textoNoDisponible={textoNoDisponible}
                  prioridad={indice === 0}
                  sizes="240px"
                />
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}

function ListaReducida({ pasos, textoNoDisponible }: ScrollTimelineProps) {
  return (
    <ol className="grid gap-12">
      {pasos.map((paso, indice) => {
        const Icono = paso.icono
          ? ICONOS_FUNCIONALIDADES[paso.icono]
          : null;

        return (
          <li
            key={paso.titulo}
            className="grid gap-6 sm:grid-cols-2 sm:items-center"
          >
            <div>
              <span className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-orange-700">
                {String(indice + 1).padStart(2, '0')}
              </span>
              <div className="mt-3 flex items-center gap-2">
                {Icono && (
                  <Icono
                    aria-hidden="true"
                    size={18}
                    className="text-orange-700"
                  />
                )}
                <h3 className="font-heading text-xl font-semibold tracking-tight text-stone-950">
                  {paso.titulo}
                </h3>
              </div>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                {paso.texto}
              </p>
              <Puntos puntos={paso.puntos} />
            </div>
            <div>
              <Captura
                {...paso.imagen}
                marco="navegador"
                textoNoDisponible={textoNoDisponible}
                prioridad={indice < 2}
              />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function ScrollTimeline({
  pasos,
  textoNoDisponible,
}: ScrollTimelineProps) {
  const prefiereReducido = useSyncExternalStore(
    suscribirPreferenciaReducida,
    obtenerPreferenciaReducida,
    obtenerPreferenciaReducidaServidor,
  );

  if (prefiereReducido) {
    return (
      <ListaReducida pasos={pasos} textoNoDisponible={textoNoDisponible} />
    );
  }

  return (
    <>
      <TimelineEscritorio
        pasos={pasos}
        textoNoDisponible={textoNoDisponible}
      />
      <TimelineCelular pasos={pasos} textoNoDisponible={textoNoDisponible} />
    </>
  );
}
