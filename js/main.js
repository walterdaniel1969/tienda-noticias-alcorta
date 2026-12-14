const grilla = document.getElementById("grilla");
const vacio = document.getElementById("vacio");
const conteo = document.getElementById("conteo");
const buscador = document.getElementById("buscador");
const orden = document.getElementById("orden");
const navCats = document.getElementById("categorias");
const btnFavs = document.getElementById("btn-favs");
const favCount = document.getElementById("fav-count");
const toast = document.getElementById("toast");
const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;

let productos = [];
let categoriaActiva = "Todos";
let soloFavs = false;
let favs = new Set(JSON.parse(localStorage.getItem("favs") || "[]"));

const fmt = n => "$" + Number(n || 0).toLocaleString("es-AR");
const esc = s => String(s || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function mostrarToast(t) {
  toast.textContent = t;
  toast.classList.add("mostrar");
  clearTimeout(mostrarToast._t);
  mostrarToast._t = setTimeout(() => toast.classList.remove("mostrar"), 2400);
}
function guardarFavs() {
  localStorage.setItem("favs", JSON.stringify([...favs]));
  favCount.textContent = favs.size;
}

function renderCats() {
  const cats = ["Todos", ...new Set(productos.map(p => p.categoria).filter(Boolean))];
  navCats.innerHTML = cats.map(c =>
    `<button class="cat ${c === categoriaActiva ? "activa" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  navCats.querySelectorAll(".cat").forEach(b => b.onclick = () => { categoriaActiva = b.dataset.cat; renderCats(); render(); });
  const palabras = ["Ofertas", "Compra protegida", "Envío a todo el país", "Elegidos a mano", "Mercado Libre", "Sin vueltas"];
  const mitad = palabras.map(p => `<span>${p} <b>★</b></span>`).join("");
  document.getElementById("marquee").innerHTML = mitad + mitad;
}

function animarTarjetas() {
  const cards = grilla.querySelectorAll(".card");
  if (reducido || !window.gsap) { cards.forEach(c => { c.classList.add("visible"); c.style.transform = "none"; }); return; }
  gsap.to(cards, { opacity: 1, y: 0, duration: .75, stagger: .07, ease: "power3.out",
    onStart: () => cards.forEach(c => c.classList.add("visible")) });
  if (!matchMedia("(hover: none)").matches) {
    cards.forEach(card => {
      card.addEventListener("mousemove", e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        gsap.to(card, { rotationY: x * 9, rotationX: -y * 9, y: -6, duration: .4, ease: "power2.out" });
      });
      card.addEventListener("mouseleave", () =>
        gsap.to(card, { rotationY: 0, rotationX: 0, y: 0, duration: .6, ease: "elastic.out(1,.55)" }));
    });
  }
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
    const estaba = favs.has(b.dataset.fav);
    estaba ? favs.delete(b.dataset.fav) : favs.add(b.dataset.fav);
    guardarFavs();
    mostrarToast(estaba ? "Sacado de favoritos" : "♥ Guardado en favoritos");
    render();
  });
  grilla.querySelectorAll("[data-share]").forEach(b => b.onclick = async () => {
    const datos = { title: b.dataset.share, text: b.dataset.share + " — recomendado por Noticias Alcorta y Zona", url: b.dataset.link };
    if (navigator.share) { try { await navigator.share(datos); } catch (e) {} }
    else window.open("https://wa.me/?text=" + encodeURIComponent(datos.text + " " + datos.url), "_blank");
  });
  animarTarjetas();
}

buscador.oninput = render;
orden.onchange = render;
btnFavs.onclick = () => { soloFavs = !soloFavs; btnFavs.classList.toggle("activo", soloFavs); render(); };

/* Entrada cinematográfica */
function entrada() {
  document.getElementById("preloader").classList.add("listo");
  if (reducido || !window.gsap) {
    document.querySelectorAll(".reveal").forEach(e => { e.style.opacity = 1; e.style.transform = "none"; });
    document.querySelectorAll(".hero h1 .linea>span").forEach(e => e.style.transform = "none");
    return;
  }
  if (window.Lenis) {
    const lenis = new Lenis({ duration: 1.15 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    if (window.ScrollTrigger) lenis.on("scroll", ScrollTrigger.update);
  }
  const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
  tl.to(".hero h1 .linea>span", { y: 0, duration: 1.05, stagger: .13 })
    .to(".reveal", { opacity: 1, y: 0, duration: .85, stagger: .12 }, "-=.55");
  document.querySelectorAll("[data-count]").forEach(el => {
    const fin = Number(el.dataset.count), obj = { v: 0 };
    gsap.to(obj, { v: fin, duration: 1.6, delay: .5, ease: "power2.out",
      onUpdate: () => el.textContent = Math.round(obj.v) });
  });
  if (window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(".cta", { opacity: 0, y: 60, scale: .97, duration: .9, ease: "power3.out",
      scrollTrigger: { trigger: ".cta", start: "top 88%" } });
    gsap.to(".orbe1", { y: 220, scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 1.4 } });
    gsap.to(".orbe2", { y: -180, scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 1.4 } });
  }
  const cursor = document.getElementById("cursor");
  addEventListener("mousemove", e => gsap.to(cursor, { left: e.clientX, top: e.clientY, duration: .55, ease: "power3.out" }));
}

fetch("productos.json?v=" + Date.now())
  .then(r => r.json())
  .then(d => { productos = d; guardarFavs(); renderCats(); render(); entrada(); })
  .catch(() => { vacio.hidden = false; vacio.textContent = "No se pudieron cargar los productos."; entrada(); });
