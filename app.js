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
    // Cubiertos por defecto si añades un maridaje nuevo
    svgInterior = `
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
      <path d="M7 2v20" />
      <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />`;
  }

  return `<svg class="pairing-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svgInterior}</svg>`;
}
function abrirModal(c) {
  const vasoSlug = normalizarNombreVaso(c.beer_glass);
  const vasoImg = `img/vasos/${vasoSlug}.png`;
  const tieneFotoServida = Boolean(c.foto_servida);
  const tienePremios = Array.isArray(c.premios_logros) && c.premios_logros.length > 0;
  const codigosTexto = Array.isArray(c.codigo_escaner)
    ? c.codigo_escaner.filter(Boolean).join(" · ")
    : (c.codigo_escaner || "");

  modalContenidoEl.innerHTML = `
    <div class="photo-stage">
      <img id="modal-foto" src="${c.foto_portada}" alt="${c.nombre}" />
    </div>

    <div class="detail-header">
      <h2 id="modal-titulo">${c.nombre}</h2>
    </div>

    <div class="spec-sheet">
      <!-- Línea 1: Grados, Amargor (IBU) y Color (EBC) -->
      <div class="spec-row spec-metrics">
        <span class="metric-inline"><small>Grados</small> <strong>${c.alc}</strong></span>
        <span class="sep">|</span>
        <span class="metric-inline"><small>Amargor (IBU)</small> <strong>${c.ibu ?? "-"}</strong></span>
        <span class="sep">|</span>
        <span class="metric-inline"><small>Color (EBC)</small> <strong>${c.ebc ?? "-"}</strong></span>
      </div>

      <!-- Línea 2: Estilo y Maltas/Lúpulos (sin icono y alineados) -->
      <div class="spec-row spec-stack">
        <div class="spec-line">
          <strong class="spec-label">Estilo:</strong> <strong class="spec-style">${c.estilo}</strong>
        </div>
        <div class="spec-line">
          <strong class="spec-label">Maltas y lúpulos:</strong> ${c.maltas_lupulos}
        </div>
      </div>

      <!-- Línea 3: Año, Ciudad/País con bandera real y Fabricante -->
      <div class="spec-row spec-inline">
        <span>📅 <strong>Desde ${c.anio ?? "-"}</strong></span>
        <span class="sep">·</span>
        <span class="origin-badge">
          <svg class="pin-svg" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#d40000" fill-rule="evenodd" d="M12 2 C7.86 2 4.5 5.36 4.5 9.5 C4.5 14.3 9.7 19.6 11.45 21.75 Q12 22.35 12.55 21.75 C14.3 19.6 19.5 14.3 19.5 9.5 C19.5 5.36 16.14 2 12 2 Z M12 13.1 A3.6 3.6 0 1 0 12 5.9 A3.6 3.6 0 1 0 12 13.1 Z" />
          </svg>
          <span>${c.ciudad_pais}</span>
          ${
            c.codigo_pais
              ? `<img src="https://flagcdn.com/${c.codigo_pais.toLowerCase()}.svg" alt="${c.codigo_pais.toUpperCase()}" class="flag-icon" loading="lazy" />`
              : ""
          }
        </span>
        <span class="sep">·</span>
        <span class="factory-badge">
          <svg class="factory-svg" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" fill-rule="evenodd" d="M2 21V4h5v7.5L14.5 7v4.5L22 7v14H2ZM4.5 15h3v3h-3ZM10.5 15h3v3h-3ZM16.5 15h3v3h-3Z" />
          </svg>
          <span>${c.fabricante}</span>
        </span>
      </div>

      <!-- Línea 4: Temperatura de servicio y Vaso (nombre + icono) -->
      <div class="spec-row spec-inline">
        <span>❄️ Servir a <strong>${c.temperatura_servicio}</strong></span>
        <span class="sep">|</span>
        <span class="glass-badge">
          <span>Vaso:</span>
          <strong>${c.beer_glass}</strong>
          <img src="${vasoImg}" alt="${c.beer_glass}" onerror="this.style.display='none'" />
        </span>
      </div>

    <div class="section-block">
      <h3>Notas de cata</h3>
      <div class="cata-list">
        <p><strong>Vista:</strong> ${c.notas_cata.vista}</p>
        <p><strong>Nariz:</strong> ${c.notas_cata.nariz}</p>
        <p><strong>Boca:</strong> ${c.notas_cata.boca}</p>
      </div>
    </div>

    <div class="section-block">
      <h3>Maridaje recomendado</h3>
      <div class="chips">
        ${c.maridaje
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

    <div class="section-block">
      <h3>Historia y Origen</h3>
      <ul class="story-list">
        ${c.historia_origen.map((h) => `<li>${h}</li>`).join("")}
      </ul>
    </div>

   ${
      tienePremios
        ? `
      <div class="section-block">
        <h3>Logros</h3>
        <div class="awards-grid">
          ${c.premios_logros
            .map((p) => {
              if (typeof p === "object" && p.imagen) {
                return `
                  <div class="award-badge" title="${p.nombre}">
                    <img src="${p.imagen}" alt="${p.nombre}" loading="lazy" />
                    <span>${p.nombre}</span>
                  </div>`;
              }
              const texto = typeof p === "object" ? p.nombre : p;
              return `<span class="chip award-text">🏆 ${texto}</span>`;
            })
            .join("")}
        </div>
      </div>`
        : ""
    }
    
  `;

  // Cambio entre foto de portada y foto servida
  const imgActiva = document.getElementById("modal-foto-activa");
  modalContenidoEl.querySelectorAll(".photo-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      modalContenidoEl.querySelectorAll(".photo-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      imgActiva.src = btn.dataset.src;
    });
  });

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
        qrbox: { width: 250, height: 130 }
      },
      (codigoLeido) => {
        if (navigator.vibrate) navigator.vibrate(100);
        cerrarEscaner();

        // Limpia el filtro de estilo para asegurar que encuentre la cerveza
        if (filtroEstiloSelect) {
          filtroEstiloSelect.value = "";
          filtroEstiloSelect.dispatchEvent(new Event("change"));
        }

        // Busca el código escaneado
        buscadorInput.value = codigoLeido.trim();
        buscadorInput.dispatchEvent(new Event("input"));

        // Si solo coincide 1 cerveza, abre su ficha directamente
        setTimeout(() => {
          const tarjetas = document.querySelectorAll("#catalogo .card");
          if (tarjetas.length === 1) {
            tarjetas[0].click();
          }
        }, 120);
      },
      () => {
        // Ignora los frames sin código detectado
      }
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