const grilla = document.getElementById("grilla");
const vacio = document.getElementById("vacio");
const conteo = document.getElementById("conteo");
const buscador = document.getElementById("buscador");
const orden = document.getElementById("orden");
const navCats = document.getElementById("categorias");
const btnFavs = document.getElementById("btn-favs");
const favCount = document.getElementById("fav-count");

let productos = [];
let categoriaActiva = "Todos";
let soloFavs = false;
let favs = new Set(JSON.parse(localStorage.getItem("favs") || "[]"));

const fmt = n => "$" + Number(n || 0).toLocaleString("es-AR");
const esc = s => String(s || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function guardarFavs() {
  localStorage.setItem("favs", JSON.stringify([...favs]));
  favCount.textContent = favs.size;
}

function renderCats() {
  const cats = ["Todos", ...new Set(productos.map(p => p.categoria).filter(Boolean))];
  navCats.innerHTML = cats.map(c =>
    `<button class="cat ${c === categoriaActiva ? "activa" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  navCats.querySelectorAll(".cat").forEach(b => b.onclick = () => { categoriaActiva = b.dataset.cat; renderCats(); render(); });
}

function render() {
  const q = buscador.value.trim().toLowerCase();
  let lista = productos.filter(p =>
    (categoriaActiva === "Todos" || p.categoria === categoriaActiva) &&
    (!soloFavs || favs.has(p.titulo)) &&
    (!q || (p.titulo + " " + (p.categoria || "")).toLowerCase().includes(q)));
  if (orden.value === "menor") lista = [...lista].sort((a, b) => a.precio - b.precio);
  if (orden.value === "mayor") lista = [...lista].sort((a, b) => b.precio - a.precio);
  conteo.textContent = lista.length + (lista.length === 1 ? " producto" : " productos");
  vacio.hidden = lista.length > 0;
  grilla.innerHTML = lista.map(p => {
    const esWA = (p.enlace || "").includes("wa.me");
    return `<article class="card">
      <div class="foto">
        <img src="${esc(p.foto)}" alt="${esc(p.titulo)}" loading="lazy">
        ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ""}
        <button class="fav ${favs.has(p.titulo) ? "activo" : ""}" data-fav="${esc(p.titulo)}" aria-label="Favorito">♥</button>
      </div>
      <div class="cuerpo">
        <span class="categoria">${esc(p.categoria || "")}</span>
        <h2>${esc(p.titulo)}</h2>
        <div class="precio">${fmt(p.precio)} <small>ver en la publicación</small></div>
        <div class="acciones">
          <a class="comprar ${esWA ? "wa-btn" : ""}" href="${esc(p.enlace)}" target="_blank" rel="noopener nofollow sponsored">${esWA ? "Pedir por WhatsApp" : "Comprar en Mercado Libre"}</a>
          <button class="compartir" data-share="${esc(p.titulo)}" data-link="${esc(p.enlace)}" aria-label="Compartir">↗</button>
        </div>
      </div>
    </article>`;
  }).join("");
  grilla.querySelectorAll("[data-fav]").forEach(b => b.onclick = () => {
    favs.has(b.dataset.fav) ? favs.delete(b.dataset.fav) : favs.add(b.dataset.fav);
    guardarFavs(); render();
  });
  grilla.querySelectorAll("[data-share]").forEach(b => b.onclick = async () => {
    const datos = { title: b.dataset.share, text: b.dataset.share + " — recomendado por DatoYPico", url: b.dataset.link };
    if (navigator.share) { try { await navigator.share(datos); } catch (e) {} }
    else window.open("https://wa.me/?text=" + encodeURIComponent(datos.text + " " + datos.url), "_blank");
  });
}

buscador.oninput = render;
orden.onchange = render;
btnFavs.onclick = () => { soloFavs = !soloFavs; btnFavs.classList.toggle("activo", soloFavs); render(); };

fetch("productos.json?v=" + Date.now())
  .then(r => r.json())
  .then(d => { productos = d; guardarFavs(); renderCats(); render(); })
  .catch(() => { vacio.hidden = false; vacio.textContent = "No se pudieron cargar los productos."; });
