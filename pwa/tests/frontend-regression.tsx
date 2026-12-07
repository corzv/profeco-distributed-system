import Auth from "../src/Auth";
import assert from "node:assert/strict";
import { act } from "react";
import { createRoot } from "react-dom/client";
import App from "../src/App";
import type { Cuenta } from "../src/types";
const consumer: Cuenta = {
  id: 100,
  nombre: "Consumidor Pruebas",
  correo: "prueba@example.org",
  rol: "CONSUMIDOR",
  tiendaIds: [],
};
const shops = [
  {
    id: 1,
    nombre: "Tienda Uno",
    direccion: "Centro",
    tipoEstablecimiento: "SUPERMERCADO",
  },
  {
    id: 2,
    nombre: "Tienda Dos",
    direccion: "Norte",
    tipoEstablecimiento: "MERCADO_POPULAR",
  },
];
const product = {
  id: 1,
  nombre: "Leche entera",
  marca: "Local",
  categoria: "Lácteos",
  presentacion: "1 L",
};
const preferences = {
  favoritosProductos: [1],
  favoritosTiendas: [1],
  lista: [{ productoId: 1, cantidad: 1, comprado: false }],
  busquedas: { Leche: 1 },
};
const sources: FakeSource[] = [];
const writes: Array<{ path: string; body: Record<string, unknown> }> = [];
class FakeSource {
  onopen: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  closed = false;
  constructor() {
    sources.push(this);
  }
  close() {
    this.closed = true;
  }
}
async function mount(cuenta = consumer, route = "inicio") {
  localStorage.clear();
  sources.length = 0;
  writes.length = 0;
  window.location.hash = route;
  Object.defineProperty(globalThis, "EventSource", {
    value: FakeSource,
    writable: true,
    configurable: true,
  });
  globalThis.fetch = async (input, options) => {
    const path = new URL(
      String(input),
      "http://localhost:8000",
    ).pathname.replace(/\/$/, "");
    if (options?.body)
      writes.push({ path, body: JSON.parse(String(options.body)) });
    let body: unknown = [];
    if (path === "/api/productos") body = [product];
    if (path === "/api/tiendas") body = shops;
    if (path === "/api/productos/1/precios")
      body = [
        {
          id: 1,
          monto: 25,
          fechaRegistro: "2026-12-06",
          tienda: shops[0],
          producto: product,
        },
      ];
    if (path.startsWith("/api/preferencias"))
      body =
        options?.method === "PUT"
          ? JSON.parse(String(options.body))
          : preferences;
    if (path === "/api/reportes" && options?.method === "POST")
      body = { id: 2 };
    return new Response(JSON.stringify(body), {
      status: options?.method === "POST" ? 201 : 200,
      headers: { "Content-Type": "application/json" },
    });
  };
  const host = document.getElementById("root")!;
  const root = createRoot(host);
  await act(async () => {
    root.render(
      <App cuenta={cuenta} onLogout={async () => {}} onAccount={() => {}} />,
    );
    await new Promise((r) => setTimeout(r, 15));
  });
  return {
    host,
    async route(next: string) {
      await act(async () => {
        window.location.hash = next;
        window.dispatchEvent(new Event("hashchange"));
      });
    },
    async close() {
      await act(async () => root.unmount());
      assert.ok(
        sources.every((s) => s.closed),
        "SSE debe cerrarse al desmontar",
      );
    },
  };
}
function button(text: string) {
  const value = [...document.querySelectorAll("button")].find((b) =>
    b.textContent?.includes(text),
  );
  assert.ok(value, "No se encontró " + text);
  return value;
}
export const cases = {
  "acceso y registro conservan los campos y la validación de contraseñas":
    async () => {
      localStorage.clear();
      globalThis.fetch = async () =>
        new Response(JSON.stringify({ mensaje: "Inicia sesión" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        });
      const host = document.getElementById("root")!,
        root = createRoot(host);
      try {
        await act(async () => {
          root.render(<Auth />);
          await new Promise((r) => setTimeout(r, 15));
        });
        assert.ok(host.textContent?.includes("Inicia sesión para entrar"));
        await act(async () => button("Crea tu cuenta").click());
        const form = host.querySelector("form")!;
        const set = (name: string, value: string) => {
          (
            form.querySelector('[name="' + name + '"]') as HTMLInputElement
          ).value = value;
        };
        set("nombre", "Cuenta de prueba");
        set("correo", "cuenta@example.org");
        set("contrasena", "Clave-de-prueba-2026");
        set("confirmacion", "Otra-clave-2026");
        await act(async () => {
          form.dispatchEvent(
            new Event("submit", { bubbles: true, cancelable: true }),
          );
        });
        assert.ok(host.textContent?.includes("Las contraseñas no coinciden"));
        assert.equal(
          (form.querySelector('[name="nombre"]') as HTMLInputElement).value,
          "Cuenta de prueba",
        );
      } finally {
        await act(async () => root.unmount());
      }
    },
  "consumidor conserva todas sus pantallas y el catálogo": async () => {
    const app = await mount();
    try {
      for (const route of [
        "inicio",
        "ofertas",
        "tiendas",
        "lista",
        "favoritos",
        "reportes",
        "comunidad",
        "avisos",
        "ayuda",
      ]) {
        await app.route(route);
        assert.ok(app.host.querySelector("main h1")?.textContent);
        assert.ok(
          !app.host.textContent?.includes("Conectemos con tus tiendas"),
        );
      }
      await app.route("inicio");
      assert.ok(app.host.querySelector(".product-card"));
    } finally {
      await app.close();
    }
  },
  "las pantallas privilegiadas respetan el rol": async () => {
    let app = await mount();
    try {
      await app.route("comercio");
      assert.equal(window.location.hash, "#inicio");
      await app.route("supervision");
      assert.equal(window.location.hash, "#inicio");
    } finally {
      await app.close();
    }
    app = await mount(
      { ...consumer, rol: "ADMIN_TIENDA", tiendaIds: [1] },
      "comercio",
    );
    try {
      assert.ok(app.host.textContent?.includes("Publicar oferta"));
      assert.ok(
        !app.host.querySelector("nav")?.textContent?.includes("Supervisión"),
      );
    } finally {
      await app.close();
    }
    app = await mount({ ...consumer, rol: "AGENTE_PROFECO" }, "supervision");
    try {
      assert.ok(app.host.textContent?.includes("Registrar multa"));
      assert.ok(
        !app.host.querySelector("nav")?.textContent?.includes("Comunidad"),
      );
    } finally {
      await app.close();
    }
  },
  "un aviso y la actualización del catálogo no remontan ni borran el formulario abierto":
    async () => {
      const app = await mount(consumer, "reportes");
      try {
        await act(async () => button("Crear reporte").click());
        const dialog = app.host.querySelector("dialog")!;
        const select = dialog.querySelector(
          'select[name="tienda"]',
        )! as HTMLSelectElement;
        await act(async () => {
          select.value = "2";
          select.dispatchEvent(new Event("change", { bubbles: true }));
        });
        assert.equal(
          dialog.querySelector('select[name="tienda"]'),
          select,
          "El selector debe conservar su identidad",
        );
        assert.equal(select.value, "2");
        const textarea = dialog.querySelector("textarea")!;
        textarea.value = "No borrar este reporte";
        textarea.focus();
        await act(async () => {
          sources[0].onmessage?.({
            data: JSON.stringify({
              id: "aviso-test",
              tipo: "OFERTA_PUBLICADA",
              mensaje: "Oferta nueva",
              fecha: "2026-12-06T12:00:00",
              leido: false,
            }),
          });
          await new Promise((r) => setTimeout(r, 15));
        });
        assert.equal(app.host.querySelector("dialog"), dialog);
        assert.equal(dialog.querySelector("textarea"), textarea);
        assert.equal(textarea.value, "No borrar este reporte");
        assert.equal(document.activeElement, textarea);
        await act(async () => {
          dialog
            .querySelector("form")!
            .dispatchEvent(
              new Event("submit", { bubbles: true, cancelable: true }),
            );
          await new Promise((r) => setTimeout(r, 10));
        });
        const report = writes.find((w) => w.path === "/api/reportes");
        assert.equal(report?.body.tiendaId, 2);
        assert.equal(report?.body.descripcion, "No borrar este reporte");
        assert.ok(!app.host.querySelector("dialog"));
      } finally {
        await app.close();
      }
    },
};
