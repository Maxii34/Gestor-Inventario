'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { LuArrowRight, LuMenu, LuX } from 'react-icons/lu';
import { BrandLockup } from '@/components/ui/BrandLockup';
import { encabezado, enlaces, navegacion } from '@/content/site';

const ENLACE_NAV =
  'flex min-h-11 items-center rounded-full px-3.5 text-sm font-medium text-stone-600 transition-colors duration-200 hover:bg-stone-100 hover:text-stone-950';

export function LandingHeader() {
  const [desplazado, setDesplazado] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const botonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const alDesplazar = () => setDesplazado(window.scrollY > 8);
    alDesplazar();
    window.addEventListener('scroll', alDesplazar, { passive: true });
    return () => window.removeEventListener('scroll', alDesplazar);
  }, []);

  useEffect(() => {
    if (!menuAbierto) return;

    const alPresionar = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuAbierto(false);
        botonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, [menuAbierto]);

  const cerrarMenu = () => setMenuAbierto(false);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        desplazado
          ? 'border-stone-200/80 bg-[#fffaf5]/92 shadow-[0_12px_32px_-20px_rgb(28_25_23/0.35)] backdrop-blur-md'
          : 'border-transparent bg-[#fffaf5]/75 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:h-[4.5rem] sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label={encabezado.ariaInicio}
          className="inline-flex min-h-11 items-center rounded-lg"
        >
          <BrandLockup size="sm" />
        </Link>

        <nav
          aria-label={encabezado.ariaNavegacion}
          className="hidden items-center gap-1 lg:flex"
        >
          {navegacion.map((item) => (
            <a key={item.href} href={item.href} className={ENLACE_NAV}>
              {item.etiqueta}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={enlaces.login}
            className="hidden min-h-11 items-center rounded-full px-3.5 text-sm font-semibold text-stone-700 transition-colors duration-200 hover:bg-stone-100 hover:text-stone-950 sm:inline-flex"
          >
            {encabezado.ingresar}
          </Link>
          <a
            href={enlaces.whatsappProbar}
            target="_blank"
            rel="noreferrer"
            className="hidden min-h-11 items-center justify-center gap-2 rounded-full bg-orange-700 px-5 text-sm font-semibold text-white shadow-lg shadow-orange-900/15 transition-all duration-200 hover:bg-orange-800 hover:shadow-xl hover:shadow-orange-900/20 sm:inline-flex"
          >
            {encabezado.probar}
            <LuArrowRight aria-hidden="true" size={15} />
          </a>

          <button
            ref={botonRef}
            type="button"
            onClick={() => setMenuAbierto((valor) => !valor)}
            aria-expanded={menuAbierto}
            aria-controls="menu-movil"
            aria-label={menuAbierto ? 'Cerrar menú' : encabezado.menu}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-stone-300 bg-white/80 text-stone-700 transition-colors duration-200 hover:border-stone-400 hover:bg-white lg:hidden"
          >
            {menuAbierto ? (
              <LuX aria-hidden="true" size={20} />
            ) : (
              <LuMenu aria-hidden="true" size={20} />
            )}
          </button>
        </div>
      </div>

      {menuAbierto && (
        <div
          id="menu-movil"
          className="border-t border-stone-200 bg-[#fffaf5] px-4 pb-5 pt-3 shadow-[0_24px_40px_-28px_rgb(28_25_23/0.45)] lg:hidden"
        >
          <nav aria-label={encabezado.ariaNavegacion} className="grid gap-1">
            {navegacion.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={cerrarMenu}
                className="flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-stone-700 transition-colors duration-200 hover:bg-stone-100 hover:text-stone-950"
              >
                {item.etiqueta}
              </a>
            ))}
            <Link
              href={enlaces.login}
              onClick={cerrarMenu}
              className="flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-stone-800 transition-colors duration-200 hover:bg-stone-100"
            >
              {encabezado.ingresar}
            </Link>
            <a
              href={enlaces.whatsappProbar}
              target="_blank"
              rel="noreferrer"
              onClick={cerrarMenu}
              className="mt-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-orange-700 px-5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-orange-800"
            >
              {encabezado.probar}
              <LuArrowRight aria-hidden="true" size={16} />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
