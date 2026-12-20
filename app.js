const DATA_URL = "cervezas.json";

let todasLasCervezas = [];

const catalogoEl = document.getElementById("catalogo");
const sinResultadosEl = document.getElementById("sin-resultados");
const contadorEl = document.getElementById("contador-cervezas");
const buscadorEl = document.getElementById("buscador");
const filtroEstiloEl = document.getElementById("filtro-estilo");

const modalEl = document.getElementById("modal");
const modalContenidoEl = document.getElementById("modal-contenido");
const modalCerrarEl = document.getElementById("modal-cerrar");
const modalBackdropEl = document.getElementById("modal-backdrop");

async function iniciar() {
  try {
    const res = await fetch(`cervezas.json?v=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) throw new Error("No se pudo cargar cervezas.json");
    todasLasCervezas = await res.json();

    poblarEstilos(todasLasCervezas);
    renderizarCatalogo(todasLasCervezas);
  } catch (error) {
    catalogoEl.innerHTML = `<p class="empty">Error al cargar el catálogo: ${error.message}</p>`;
  }
}

function poblarEstilos(cervezas) {
  const estilos = new Set();
  cervezas.forEach((c) => {
    if (c.estilo) {
      c.estilo.split(",").forEach((e) => estilos.add(e.trim()));
    }
  });

  [...estilos].sort().forEach((estilo) => {
    const opt = document.createElement("option");
    opt.value = estilo.toLowerCase();
    opt.textContent = estilo;
    filtroEstiloEl.appendChild(opt);
  });
}

function renderizarCatalogo(lista) {
  catalogoEl.innerHTML = "";
  contadorEl.textContent = `${lista.length} ${lista.length === 1 ? "cerveza" : "cervezas"}`;

  if (!lista.length) {
    sinResultadosEl.classList.remove("hidden");
    return;
  }
  sinResultadosEl.classList.add("hidden");

  const fragment = document.createDocumentFragment();

  lista.forEach((cerveza) => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div class="card-media">
        <img src="${cerveza.foto_portada}" alt="${cerveza.nombre}" loading="lazy" />
      </div>
      <div class="card-body">
        <span class="card-style">${cerveza.estilo}</span>
        <h2 class="card-title">${cerveza.nombre}</h2>
        <p class="card-origin">${cerveza.ciudad_pais}</p>
        <div class="card-metrics">
          <span>ALC <strong>${cerveza.alc}</strong></span>
          <span>IBU <strong>${cerveza.ibu ?? "-"}</strong></span>
          <span>EBC <strong>${cerveza.ebc ?? "-"}</strong></span>
        </div>
      </div>
    `;
    card.addEventListener("click", () => abrirModal(cerveza));
    fragment.appendChild(card);
  });

  catalogoEl.appendChild(fragment);
}

function filtrar() {
  const texto = buscadorEl.value.trim().toLowerCase();
  const estiloSeleccionado = filtroEstiloEl.value;

  const filtradas = todasLasCervezas.filter((c) => {
    const codigos = Array.isArray(c.codigo_escaner)
      ? c.codigo_escaner.join(" ")
      : (c.codigo_escaner || "");

    const coincideTexto =
      !texto ||
      c.nombre.toLowerCase().includes(texto) ||
      c.estilo.toLowerCase().includes(texto) ||
      c.ciudad_pais.toLowerCase().includes(texto) ||
      c.fabricante.toLowerCase().includes(texto) ||
      codigos.toLowerCase().includes(texto);

    const coincideEstilo =
      !estiloSeleccionado || c.estilo.toLowerCase().includes(estiloSeleccionado);

    return coincideTexto && coincideEstilo;
  });

  renderizarCatalogo(filtradas);
}

function normalizarNombreVaso(vaso) {
  return (vaso || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function obtenerIconoMaridaje(texto) {
  const t = (texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  let svgInterior = "";

  if (t.includes("embutid") || t.includes("jamon") || t.includes("iberic") || t.includes("choriz")) {
    svgInterior = `
      <ellipse cx="7.8" cy="16.2" rx="4.2" ry="2.8" transform="rotate(45 7.8 16.2)" />
      <path d="M4.83 13.23l8-8a4.2 2.8 45 0 1 5.94 5.94l-8 8" />
      <circle cx="7" cy="15.3" r="0.6" fill="currentColor" stroke="none" />
      <circle cx="8.9" cy="16.2" r="0.6" fill="currentColor" stroke="none" />
      <circle cx="7.4" cy="17.6" r="0.55" fill="currentColor" stroke="none" />`;
  } else if (t.includes("ave") || t.includes("pollo") || t.includes("pavo")) {
    svgInterior = `
      <path d="M10.5 11.5C9.2 9.5 10.5 5.6 13.7 4.4a4.8 4.8 0 0 1 5.9 5.9c-1.2 3.2-5.1 4.5-7.1 3.2L8.8 17.2a1.8 1.8 0 1 1-2.6.6 1.8 1.8 0 1 1 .6-2.6Z" />
      <path d="M10.5 11.5l2 2" />`;
  } else if (t.includes("carne") || t.includes("asado") || t.includes("barbacoa") || t.includes("ternera") || t.includes("cerdo")) {
    svgInterior = `
      <path d="M4.5 12.5c0-3.8 3.6-7 8.3-7 3.7 0 6.7 1.8 6.7 4.7 0 3.6-3.1 6.3-7 6.8-4.2.5-8-1-8-4.5Z" />
      <circle cx="14.2" cy="9.8" r="1.6" />
      <path d="M4.5 12.5v2.5c0 3.5 3.8 5 8 4.5 3.9-.5 7-3.2 7-6.8v-2.5" />`;
  } else if (t.includes("picant") || t.includes("chile") || t.includes("mexican") || t.includes("especiad")) {
    svgInterior = `
      <path d="M16.8 7.2c.6-2 2-3.5 3.7-3.7" />
      <path d="M14.2 7.4c2-1 4.6.5 4.6 2.8 0 5.8-6 10.2-13.3 9.8-.8-.1-1.1-.8-.6-1.6 3.5-.9 6.6-5.2 7.9-9.2.3-1 .7-1.5 1.4-1.8Z" />`;
  } else if (t.includes("pescad") || t.includes("atun") || t.includes("salmon")) {
    svgInterior = `
      <path d="M2.5 12c2.8-4.2 7-6 11.5-5.2 2.4.4 4.2 1.6 5.5 3.2L22 7v10l-2.5-3c-1.3 1.6-3.1 2.8-5.5 3.2-4.5.8-8.7-1-11.5-5.2Z" />
      <circle cx="7.5" cy="11" r="1" fill="currentColor" stroke="none" />`;
  } else if (t.includes("marisc") || t.includes("ostra") || t.includes("gamba")) {
    svgInterior = `
      <path d="M9 20h6" />
      <path d="M12 19c-4.2 0-8.5-3-8.5-7.2 0-4.2 3.8-7.3 8.5-7.3s8.5 3.1 8.5 7.3c0 4.2-4.3 7.2-8.5 7.2Z" />
      <path d="M12 19V4.8M12 19L7.2 6.5M12 19l4.8-12.5" />`;
  } else if (t.includes("queso")) {
    svgInterior = `
      <path d="M3 10.5L19.5 6l1.5 4.5v8H3v-8Z" />
      <path d="M3 10.5h18" />
      <circle cx="8.5" cy="14.5" r="1.4" />
      <circle cx="15" cy="15.8" r="1.1" />
      <circle cx="12.5" cy="12.8" r="0.7" fill="currentColor" stroke="none" />`;
  } else if (t.includes("ensalad") || t.includes("verdur") || t.includes("veget")) {
    svgInterior = `
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z" />
      <path d="M2 21c0-3 1.9-5.4 5.1-6C9.5 14.5 12 13 13 12" />`;
  } else if (t.includes("postre") || t.includes("chocolat") || t.includes("dulce")) {
    svgInterior = `
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M4 9.5h16M4 14.5h16M9.5 4v16M14.5 4v16" />`;
  } else {
    svgInterior = `
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
      <path d="M7 2v20" />
      <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />`;
  }

  return `<svg class="pairing-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svgInterior}</svg>`;
}

const ICONOS_FICHA = {
  calendario: `<svg class="meta-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  temperatura: `<svg class="meta-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0Z"/></svg>`,
  trofeo: `<svg class="meta-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`
};

function obtenerPerfilCata(c) {
  if (c.perfil_cata) return c.perfil_cata;

  const alc = parseFloat(String(c.alc || "5").replace(",", ".")) || 5;
  const ibu = Number(c.ibu) || 20;
  const texto = `${c.notas_cata?.vista || ""} ${c.notas_cata?.nariz || ""} ${c.notas_cata?.boca || ""}`.toLowerCase();
  const clamp = (n) => Math.max(1, Math.min(5, Math.round(n)));

  const amargor = ibu <= 12 ? 1 : ibu <= 22 ? 2 : ibu <= 35 ? 3 : ibu <= 55 ? 4 : 5;
  const cuerpo = texto.includes("robusto") || texto.includes("denso") || alc >= 7 ? 4
    : texto.includes("ligero") || alc <= 4.5 ? 2 : 3;
  const dulzor = texto.includes("dulce") || texto.includes("caramelo") || texto.includes("miel") ? 4
    : texto.includes("seco") ? 2 : 3;
  const aroma = texto.includes("muy aromática") || texto.includes("intenso") || ibu >= 40 ? 4 : 3;
  const persistencia = texto.includes("persistente") || texto.includes("prolongado") || alc >= 6.5 ? 4
    : texto.includes("ligero") ? 2 : 3;

  return {
    cuerpo: clamp(cuerpo),
    dulzor: clamp(dulzor),
    amargor: clamp(amargor),
    aroma: clamp(aroma),
    persistencia: clamp(persistencia)
  };
}

function renderizarPerfilCata(c) {
  const perfil = obtenerPerfilCata(c);
  const atributos = [
    { label: "Cuerpo", valor: perfil.cuerpo },
    { label: "Dulzor", valor: perfil.dulzor },
    { label: "Amargor", valor: perfil.amargor },
    { label: "Aroma", valor: perfil.aroma },
    { label: "Persistencia", valor: perfil.persistencia }
  ];

  return `
    <div class="tasting-profile">
      ${atributos
        .map(
          (a) => `
        <div class="tasting-row">
          <span class="tasting-label">${a.label}</span>
          <div class="tasting-bar" aria-label="${a.label}: ${a.valor} de 5">
            ${[1, 2, 3, 4, 5]
              .map((n) => `<span class="tasting-dot ${n <= a.valor ? "filled" : ""}"></span>`)
              .join("")}
          </div>
        </div>`
        )
        .join("")}
    </div>`;
}
function separarMaltasYLupulos(c) {
  if (c.maltas || c.lupulos) {
    return {
      maltas: (c.maltas || "").trim(),
      lupulos: (c.lupulos || "").trim()
    };
  }

  const texto = (c.maltas_lupulos || "").trim();
  if (!texto) return { maltas: "", lupulos: "" };

  const match = texto.match(/^(.*?)(?:[,;.]?\s*(?:y\s+)?)(l[uú]pulos?\b.*)$/i);
  if (match) {
    const maltas = match[1].replace(/[,;.\s]+$/, "").trim();
    const lupulosRaw = match[2].trim();
    const lupulos = lupulosRaw.charAt(0).toUpperCase() + lupulosRaw.slice(1);
    return { maltas, lupulos };
  }

  if (/^l[uú]pulos?\b/i.test(texto)) {
    return { maltas: "", lupulos: texto };
  }

  return { maltas: texto, lupulos: "" };
}

function abrirModal(c) {
  const vasoSlug = normalizarNombreVaso(c.beer_glass);
  const vasoImg = `img/vasos/${vasoSlug}.png`;
  const tienePremios = Array.isArray(c.premios_logros) && c.premios_logros.length > 0;

  const historia = Array.isArray(c.historia_origen) ? c.historia_origen : [];
  const historiaVisible = historia.slice(0, 2);
  const historiaOculta = historia.slice(2);
  const { maltas, lupulos } = separarMaltasYLupulos(c);

  modalContenidoEl.innerHTML = `
    <div class="photo-stage">
      <img id="modal-foto" src="${c.foto_portada}" alt="${c.nombre}" />
    </div>

    <div class="detail-header">
      <h2 id="modal-titulo">${c.nombre}</h2>
    </div>

    <div class="spec-sheet">
      <div class="spec-row spec-metrics">
        <span class="metric-inline"><small>Grados</small> <strong>${c.alc}</strong></span>
        <span class="sep">|</span>
        <span class="metric-inline"><small>Amargor (IBU)</small> <strong>${c.ibu ?? "-"}</strong></span>
        <span class="sep">|</span>
        <span class="metric-inline"><small>Color (EBC)</small> <strong>${c.ebc ?? "-"}</strong></span>
      </div>

      <div class="spec-row spec-stack">
        <div class="spec-line">
          <strong class="spec-label">Estilo:</strong> <strong class="spec-style">${c.estilo}</strong>
        </div>
        ${
          maltas
            ? `<div class="spec-line"><strong class="spec-label">Maltas:</strong> ${maltas}</div>`
            : ""
        }
        ${
          lupulos
            ? `<div class="spec-line"><strong class="spec-label">Lúpulos:</strong> ${lupulos}</div>`
            : ""
        }
      </div>

      <div class="spec-row spec-inline">
        <span class="meta-item">
          ${ICONOS_FICHA.calendario}
          <strong>Desde ${c.anio ?? "-"}</strong>
        </span>
        <span class="sep">·</span>
        <span class="origin-badge">
          <svg class="meta-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          <span>${c.ciudad_pais}</span>
        </span>
        <span class="sep">·</span>
        <span class="factory-badge">
          <svg class="meta-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/>
          </svg>
          <span>${c.fabricante}</span>
        </span>
      </div>

      <div class="spec-row spec-inline">
        <span class="meta-item">
          ${ICONOS_FICHA.temperatura}
          <span>Servir a <strong>${c.temperatura_servicio || "-"}</strong></span>
        </span>
        <span class="sep">|</span>
        <span class="glass-badge">
          <span>Vaso:</span>
          <strong>${c.beer_glass || "-"}</strong>
          <img src="${vasoImg}" alt="${c.beer_glass}" onerror="this.style.display='none'" />
        </span>
      </div>
    </div>

    <div class="section-block section-cata">
      <h3>Notas de cata</h3>
      ${renderizarPerfilCata(c)}
      <div class="cata-list">
        <p><strong>Vista:</strong> ${c.notas_cata?.vista || "-"}</p>
        <p><strong>Nariz:</strong> ${c.notas_cata?.nariz || "-"}</p>
        <p><strong>Boca:</strong> ${c.notas_cata?.boca || "-"}</p>
      </div>
    </div>

    <div class="section-block">
      <h3>Maridaje recomendado</h3>
      <div class="chips">
        ${(c.maridaje || [])
          .map(
            (m) => `
            <span class="chip" title="${m}" aria-label="${m}">
              ${obtenerIconoMaridaje(m)}
              <span class="chip-label">${m}</span>
            </span>`
          )
          .join("")}
      </div>
    </div>

    ${
      historia.length
        ? `
      <div class="section-block">
        <h3>Historia y Origen</h3>
        <ul class="story-list">
          ${historiaVisible.map((h) => `<li>${h}</li>`).join("")}
        </ul>
        ${
          historiaOculta.length
            ? `
          <ul class="story-list story-extra hidden" id="story-extra">
            ${historiaOculta.map((h) => `<li>${h}</li>`).join("")}
          </ul>
          <button type="button" class="btn-story-toggle" id="btn-story-toggle" aria-expanded="false">
            Leer historia completa
          </button>`
            : ""
        }
      </div>`
        : ""
    }

    ${
      tienePremios
        ? `
      <div class="section-block">
        <h3>Logros</h3>
        <div class="awards-grid">
          ${c.premios_logros
            .map((p) => {
              const texto = typeof p === "object" ? p.nombre : p;
              const partes = texto.split("—").map((s) => s.trim());
              const titulo = partes[0];
              const detalle = partes[1] || "";

              if (typeof p === "object" && p.imagen) {
                return `
                  <div class="award-badge" title="${texto}">
                    <div class="award-img-wrap">
                      <img src="${p.imagen}" alt="${titulo}" loading="lazy" />
                    </div>
                    <strong class="award-name">${titulo}</strong>
                    ${detalle ? `<span class="award-detail">${detalle}</span>` : ""}
                  </div>`;
              }
              return `
                <div class="award-text-pill">
                  ${ICONOS_FICHA.trofeo}
                  <div>
                    <strong class="award-name">${titulo}</strong>
                    ${detalle ? `<span class="award-detail">${detalle}</span>` : ""}
                  </div>
                </div>`;
            })
            .join("")}
        </div>
      </div>`
        : ""
    }
    <p class="modal-disclaimer">
      Información orientativa basada en datos de los fabricantes. Puede contener variaciones o datos incompletos.
    </p>
  `;

  const btnStory = document.getElementById("btn-story-toggle");
  const storyExtra = document.getElementById("story-extra");
  if (btnStory && storyExtra) {
    btnStory.addEventListener("click", () => {
      const oculto = storyExtra.classList.toggle("hidden");
      btnStory.setAttribute("aria-expanded", String(!oculto));
      btnStory.textContent = oculto ? "Leer historia completa" : "Mostrar menos";
    });
  }

  modalEl.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function cerrarModal() {
  modalEl.classList.add("hidden");
  document.body.style.overflow = "";
}

buscadorEl.addEventListener("input", filtrar);
filtroEstiloEl.addEventListener("change", filtrar);
modalCerrarEl.addEventListener("click", cerrarModal);
modalBackdropEl.addEventListener("click", cerrarModal);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modalEl.classList.contains("hidden")) cerrarModal();
});

iniciar();

/* Zoom de imagen en el modal */
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCerrar = document.getElementById("lightbox-cerrar");

document.addEventListener("click", (e) => {
  if (e.target.id === "modal-foto") {
    lightboxImg.src = e.target.src;
    lightboxImg.alt = e.target.alt;
    lightbox.classList.remove("hidden");
  }
});

lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox || e.target === lightboxCerrar) {
    lightbox.classList.add("hidden");
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !lightbox.classList.contains("hidden")) {
    lightbox.classList.add("hidden");
  }
});

/* Escáner de código de barras con cámara */
const btnEscanear = document.getElementById("btn-escanear");
const scannerModal = document.getElementById("scanner-modal");
const scannerBackdrop = document.getElementById("scanner-backdrop");
const scannerCerrar = document.getElementById("scanner-cerrar");
const scannerEstado = document.getElementById("scanner-estado");
const buscadorInput = document.getElementById("buscador");
const filtroEstiloSelect = document.getElementById("filtro-estilo");

let html5QrCode = null;
let escaneando = false;

async function abrirEscaner() {
  scannerModal.classList.remove("hidden");
  scannerEstado.textContent = "Iniciando cámara...";

  try {
    if (!html5QrCode) {
      html5QrCode = new Html5Qrcode("scanner-reader", {
        formatsToSupport: [
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
          Html5QrcodeSupportedFormats.CODE_128
        ],
        verbose: false
      });
    }

    await html5QrCode.start(
      { facingMode: "environment" },
      {
        fps: 10,
        qrbox: (viewfinderWidth, viewfinderHeight) => ({
          width: Math.floor(viewfinderWidth * 0.85),
          height: Math.min(120, Math.floor(viewfinderHeight * 0.35))
        })
      },
      (codigoLeido) => {
        if (navigator.vibrate) navigator.vibrate(100);
        cerrarEscaner();

        if (filtroEstiloSelect) {
          filtroEstiloSelect.value = "";
          filtroEstiloSelect.dispatchEvent(new Event("change"));
        }

        buscadorInput.value = codigoLeido.trim();
        buscadorInput.dispatchEvent(new Event("input"));

        setTimeout(() => {
          const tarjetas = document.querySelectorAll("#catalogo .card");
          if (tarjetas.length === 1) {
            tarjetas[0].click();
          }
        }, 120);
      },
      () => {}
    );

    escaneando = true;
    scannerEstado.textContent = "Coloca el código de barras dentro del recuadro";
  } catch (err) {
    scannerEstado.textContent =
      "No se pudo abrir la cámara. Comprueba los permisos y que la web esté en HTTPS.";
  }
}

async function cerrarEscaner() {
  if (html5QrCode && escaneando) {
    try {
      await html5QrCode.stop();
    } catch (e) {}
    escaneando = false;
  }
  scannerModal.classList.add("hidden");
}

btnEscanear.addEventListener("click", abrirEscaner);
scannerCerrar.addEventListener("click", cerrarEscaner);
scannerBackdrop.addEventListener("click", cerrarEscaner);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !scannerModal.classList.contains("hidden")) {
    cerrarEscaner();
  }
});

/* Bloquear clic derecho y arrastre en las imágenes del catálogo */
document.addEventListener("contextmenu", (e) => {
  if (e.target.tagName === "IMG") {
    e.preventDefault();
  }
});

document.addEventListener("dragstart", (e) => {
  if (e.target.tagName === "IMG") {
    e.preventDefault();
  }
});