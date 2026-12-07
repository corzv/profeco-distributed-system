import { ArrowDownUp,Search,ShieldCheck,Tag } from "lucide-react";
import type * as React from "react";

interface Props {
  query: string;
  setQuery: React.Dispatch<React.SetStateAction<string>>;
  categories: string[];
  setCategory: React.Dispatch<React.SetStateAction<string>>;
}

export default function HomeHero({
  query,
  setQuery,
  categories,
  setCategory,
}: Props) {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="hero-kicker">
            <span /> INFORMACIÓN QUE CUIDA TU BOLSILLO
          </span>
          <h2>
            Compra mejor.
            <br />
            Haz rendir <em>tu dinero.</em>
          </h2>
          <p>
            Compara precios, descubre ofertas y elige con confianza.
            <br className="desktop-only" /> Tu próxima buena compra empieza
            aquí.
          </p>
          <form
            className="hero-search"
            onSubmit={(e) => {
              e.preventDefault();
              document
                .getElementById("catalogo")
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            <Search size={20} />
            <input
              aria-label="Buscar productos"
              placeholder="¿Qué necesitas comprar hoy?"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit">Buscar</button>
          </form>
          <div className="popular">
            Explora:{" "}
            {categories.slice(0, 3).map((c) => (
              <button key={c} onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-circle" />
          <svg viewBox="0 0 300 280">
            <path
              d="m79 122 9-56 38-7 19 69"
              fill="#f8f4e7"
              stroke="#9fae90"
              strokeWidth="2"
            />
            <path d="m88 66 14-15 33 2-9 6z" fill="#a9ba9f" />
            <path d="m88 90 42-7 8 24-45 4z" fill="#6a8b5c" />
            <path d="m148 114 6-50 39 5 7 54" fill="#e2b17d" />
            <path d="m154 64 15-15 31 9-7 11" fill="#a46b46" />
            <path
              d="m179 126 25-67q13-25 23-18 14 7 1 32l-18 61"
              fill="#d8ad6c"
            />
            <path
              d="m194 83 17 8m-11-25 17 8"
              stroke="#a47b3c"
              strokeWidth="3"
            />
            <path
              d="M119 132q-30-75-12-88 15 0 25 48-5-77 13-74 21 11 6 80 20-57 35-44 9 19-26 80"
              fill="#6d8c5d"
            />
            <path
              d="M55 125h192l-23 102H79z"
              fill="#e3c58d"
              stroke="#b39866"
              strokeWidth="2"
            />
            <path
              d="m87 128 37-50m90 50-37-50"
              fill="none"
              stroke="#4d6b49"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M67 155h168M73 183h156M81 211h142M100 130l10 94m26-94 3 94m30-94-3 94m36-94-10 94"
              stroke="#bea16c"
              strokeWidth="3"
            />
            <rect
              x="107"
              y="157"
              width="86"
              height="41"
              rx="8"
              fill="#f4f1df"
            />
            <path
              d="m139 178 10 10 19-22"
              stroke="#517446"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
          <span className="hero-sticker">
            <ShieldCheck size={22} />
            <span>
              Tu compra,
              <br />
              <strong>bien informada.</strong>
            </span>
          </span>
          <span className="spark spark-one">✦</span>
          <span className="spark spark-two">✧</span>
        </div>
      </section>
      <div className="benefit-strip">
        <div>
          <ArrowDownUp />
          <span>Compara antes de comprar</span>
        </div>
        <div>
          <Tag />
          <span>Ofertas que sí aprovechas</span>
        </div>
        <div>
          <ShieldCheck />
          <span>Tus derechos, siempre presentes</span>
        </div>
      </div>
    </>
  );
}
