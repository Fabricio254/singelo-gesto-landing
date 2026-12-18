const SUPABASE_URL = "https://fjgugglxqyhlyxwzvdts.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZqZ3VnZ2x4cXlobHl4d3p2ZHRzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAzODI4NzQsImV4cCI6MjA3NTk1ODg3NH0.YGQIfxghu4yK58iVoklI1YkwwH6aoprZ06LUsWzcYPk";
const WHATSAPP_PHONE = "5527998622049";
const CATEGORY_ALIAS = { "Casamento e noivado": ["Casamento e noivado", "Flores e mimos"] };
const CATEGORY_LABEL = {
  "Aniversario": "Aniversário",
  "Cafe da manha": "Café da manhã",
  "Maternidade": "Maternidade",
  "Casamento e noivado": "Casamento e noivado",
  "Flores e mimos": "Flores e mimos",
  "Datas especiais": "Datas especiais",
  "Outros": "Outros"
};
const SEO_BY_CATEGORY = {
  "Aniversario": "Cesta de aniversário e presente personalizado para surpreender com carinho em Vila Velha, Vitória, Cariacica e Serra.",
  "Cafe da manha": "Cesta de café da manhã personalizada e cesta presente com café gourmet para momentos especiais na Grande Vitória.",
  "Maternidade": "Cesta maternidade e presente personalizado para nascimento, bebê e família em Vila Velha, Vitória, Cariacica e Serra.",
  "Casamento e noivado": "Cesta para casamento, noivado e presente romântico personalizado para celebrar com delicadeza na Grande Vitória.",
  "Flores e mimos": "Flores, mimos e cestas personalizadas para presente criativo, romântico e artesanal personalizado.",
  "Datas especiais": "Cestas de presente e presentes personalizados para Dia das Mães, Dia dos Pais, Dia dos Namorados e formatura.",
  "Outros": "Cesta personalizada, cesta para presente e presente criativo artesanal personalizado na Grande Vitória."
};
// Sazonalidade: itens cujo título contém o termo só aparecem nos meses listados (1-12).
// Para ligar/desligar uma campanha sazonal, ajuste os meses aqui.
const SEASONAL_RULES = [
  { terms: ["dia dos pais", "dias dos pais"], months: [7, 8] },
  { terms: ["dia das maes", "dias das maes"], months: [4, 5] },
  { terms: ["dia dos namorados"], months: [5, 6] },
  { terms: ["natal"], months: [11, 12] }
];
// Acentuação segura na exibição (não altera os dados do feed): só palavras inteiras conhecidas.
const ACCENT_FIXES = {
  "cafe": "café", "manha": "manhã", "balao": "balão", "baloes": "balões",
  "opcao": "opção", "opcoes": "opções", "aniversario": "aniversário",
  "romantica": "romântica", "romantico": "romântico", "romanticas": "românticas",
  "coracao": "coração", "mae": "mãe", "maes": "mães", "bebe": "bebê",
  "familia": "família", "vitoria": "vitória", "ocasiao": "ocasião",
  "personalizacao": "personalização", "entrega": "entrega", "luxo": "luxo",
  "orquidea": "orquídea", "acucar": "açúcar", "docura": "doçura",
  "lembranca": "lembrança", "lembrancas": "lembranças", "composicao": "composição",
  "selecao": "seleção", "atencao": "atenção", "surpresa": "surpresa",
  "cha": "chá", "pao": "pão", "paes": "pães", "vinho": "vinho",
  "formatura": "formatura", "celebracao": "celebração", "homenagem": "homenagem",
  "unico": "único", "unica": "única", "especial": "especial",
  "artesanal": "artesanal", "artesanais": "artesanais", "gourmet": "gourmet",
  "chocolate": "chocolate", "chocolates": "chocolates", "flores": "flores",
  "caneca": "caneca", "foto": "foto", "fotos": "fotos", "doce": "doce",
  "doces": "doces", "biscoito": "biscoito", "biscoitos": "biscoitos"
};
let products = [];
const params = new URLSearchParams(window.location.search);
let selectedCategory = params.get("categoria") || "Todas";
let searchTerm = params.get("busca") || "";
let priceRange = params.get("preco") || "todas";
let sortMode = params.get("ordem") || "padrao";
const productsEl = document.querySelector("#products");
const statusEl = document.querySelector("#status");
const filters = [...document.querySelectorAll(".filter")];
const searchEl = document.querySelector("#search");
const priceEl = document.querySelector("#price-range");
const sortEl = document.querySelector("#sort");

function stripAccents(value = "") {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
function normalizeText(value = "") {
  return stripAccents(value).replace(/[\uFFFD\u0000-\u001f]/g, "")
    .replace(/[^A-Za-z0-9\s:/?&=._,%+@#()\-]/g, "").replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n").trim();
}
function fixAccents(text = "") {
  return String(text || "").replace(/[A-Za-zÀ-ÿ]+/g, (word) => {
    const fixed = ACCENT_FIXES[stripAccents(word).toLowerCase()];
    if (!fixed) return word;
    return word[0] === word[0].toUpperCase() && word[0] !== word[0].toLowerCase()
      ? fixed[0].toUpperCase() + fixed.slice(1) : fixed;
  });
}
function displayText(value = "") {
  return fixAccents(String(value || "").replace(/[\uFFFD\u0000-\u001f]/g, "").replace(/[ \t]+/g, " ").trim());
}
function stripPrices(text = "") {
  return String(text || "")
    .replace(/(?:R\$\s*|rs\.?\s*|\$\s*)?\d{1,3}(?:\.\d{3})*,\d{2}|(?:R\$\s*|rs\.?\s*|\$\s*)?\d{2,4},\d{2}/gi, "")
    .replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}
function truncate(text, max = 300) {
  const clean = displayText(stripPrices(text));
  return clean.length > max ? clean.slice(0, max).replace(/[ ,.;:-]+$/, "") + "..." : clean;
}
function priceValue(product) {
  const number = Number(product.price);
  return Number.isFinite(number) && number > 0 ? number : null;
}
function money(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return "";
  return number.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
function productImages(product) {
  const urls = [];
  if (Array.isArray(product.image_urls)) product.image_urls.forEach(url => { if (url && !urls.includes(url)) urls.push(url); });
  if (product.image_url && !urls.includes(product.image_url)) urls.unshift(product.image_url);
  return urls.slice(0, 4);
}
function imageError(event) {
  const image = event.currentTarget;
  const alternatives = JSON.parse(image.dataset.alternatives || "[]");
  const next = alternatives.shift();
  if (next) { image.dataset.alternatives = JSON.stringify(alternatives); image.src = next; return; }
  // Sem foto válida: oculta o card inteiro para nunca mostrar imagem quebrada.
  const card = image.closest(".card");
  if (card) card.hidden = true;
}
function seoCopyFor(product) { return SEO_BY_CATEGORY[product.category] || SEO_BY_CATEGORY.Outros; }
function categoryLabel(product) { return CATEGORY_LABEL[product.category] || displayText(product.category || ""); }
function messageFor(product) {
  const title = displayText(product.title || "Produto");
  const category = categoryLabel(product);
  const price = money(product.price);
  return `Olá! Vi no site a opção "${title}" (${category}) por ${price}. Quero consultar disponibilidade para [data] com entrega em [cidade/bairro]. Pode me passar a taxa de entrega e as formas de pagamento?`;
}
function whatsappUrl(product) {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(messageFor(product))}`;
}
function categoriesForFilter(category) { return CATEGORY_ALIAS[category] || [category]; }
function isSeasonalHidden(product) {
  const title = normalizeText(product.title || "").toLowerCase();
  const month = new Date().getMonth() + 1;
  return SEASONAL_RULES.some(rule =>
    rule.terms.some(term => title.includes(term)) && !rule.months.includes(month));
}
function visibleProducts() {
  const seen = new Set();
  return products.filter(product => {
    if (priceValue(product) === null) return false;          // sem preço: oculto
    if (!productImages(product).length) return false;        // sem foto: oculto
    if (isSeasonalHidden(product)) return false;             // sazonal fora de época
    const key = normalizeText(product.title || "").toLowerCase() + "|" + priceValue(product);
    if (seen.has(key)) return false;                         // duplicidade
    seen.add(key);
    return true;
  });
}
function matchesPrice(product) {
  const price = priceValue(product);
  if (priceRange === "ate-200") return price <= 200;
  if (priceRange === "200-350") return price > 200 && price <= 350;
  if (priceRange === "acima-350") return price > 350;
  return true;
}
function matchesSearch(product) {
  if (!searchTerm.trim()) return true;
  const haystack = normalizeText([product.title, product.category, categoryLabel(product), product.description].join(" ")).toLowerCase();
  return normalizeText(searchTerm).toLowerCase().split(/\s+/).every(word => haystack.includes(word));
}
function sortProducts(list) {
  const byTitle = (a, b) => displayText(a.title || "").localeCompare(displayText(b.title || ""), "pt-BR");
  if (sortMode === "maior-preco") return [...list].sort((a, b) => priceValue(b) - priceValue(a) || byTitle(a, b));
  if (sortMode === "nome") return [...list].sort(byTitle);
  // "padrao" e "menor-preco": menor preço primeiro (comportamento anterior do catálogo)
  return [...list].sort((a, b) => priceValue(a) - priceValue(b) || byTitle(a, b));
}
function filteredProducts() {
  let list = visibleProducts();
  if (selectedCategory !== "Todas") {
    const accepted = categoriesForFilter(selectedCategory);
    list = list.filter(product => accepted.includes(product.category));
  }
  return sortProducts(list.filter(product => matchesPrice(product) && matchesSearch(product)));
}
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]));
}
function escapeAttr(value = "") { return escapeHtml(value).replace(/'/g, "&#39;"); }
const WHATSAPP_ICON = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3z"/></svg>';
function render() {
  filters.forEach(button => button.classList.toggle("active", button.dataset.category === selectedCategory));
  const list = filteredProducts();
  statusEl.textContent = list.length
    ? `${list.length} ${list.length === 1 ? "opção encontrada" : "opções encontradas"}`
    : "Nenhuma opção encontrada com esses filtros. Tente outra busca ou fale conosco pelo WhatsApp.";
  productsEl.innerHTML = list.map(product => {
    const fullDescription = displayText(stripPrices(product.description || ""));
    const description = truncate(product.description || "", 190);
    const seo = seoCopyFor(product);
    const images = productImages(product);
    const image = images[0];
    const alternatives = escapeAttr(JSON.stringify(images.slice(1)));
    const media = `<img class="card-image" src="${escapeAttr(image)}" data-alternatives="${alternatives}" alt="${escapeAttr(displayText(product.title || "Produto Singelo Gesto"))}" width="800" height="600" loading="lazy" decoding="async">`;
    const thumbs = images.length > 1
      ? `<div class="thumbs" aria-label="Fotos do produto">${images.map((url, index) =>
          `<a class="thumb" href="${escapeAttr(url)}" target="_blank" rel="noopener" aria-label="Abrir foto ${index + 1} de ${escapeAttr(displayText(product.title || "Produto"))}"><img src="${escapeAttr(url)}" alt="" width="200" height="200" loading="lazy" decoding="async"></a>`).join("")}</div>`
      : "";
    const more = fullDescription.length > 190
      ? `<details class="description-more"><summary>Ver composição completa</summary><p>${escapeHtml(fullDescription)}</p></details>` : "";
    return `<article class="card">${media}${thumbs}<div class="card-body"><h3>${escapeHtml(displayText(product.title || "Produto"))}</h3>${description ? `<p class="description">${escapeHtml(description)}</p>` : ""}${more}<p class="product-seo">${escapeHtml(seo)}</p><div class="meta"><span class="price">${escapeHtml(money(product.price))}</span><span class="category">${escapeHtml(categoryLabel(product))}</span></div><a class="product-button" href="${escapeAttr(whatsappUrl(product))}" target="_blank" rel="noopener" onclick="return gtag_report_whatsapp_conversion(this.href);">${WHATSAPP_ICON} Pedir esta pelo WhatsApp</a></div></article>`;
  }).join("");
  productsEl.querySelectorAll("img.card-image").forEach(image => {
    image.addEventListener("error", imageError);
    // Foto já quebrada em cache pode ter falhado antes do listener existir.
    if (image.complete && image.naturalWidth === 0) imageError({ currentTarget: image });
  });
  productsEl.querySelectorAll(".thumb img").forEach(image => {
    image.addEventListener("error", () => image.closest(".thumb").hidden = true, { once: true });
    if (image.complete && image.naturalWidth === 0) image.closest(".thumb").hidden = true;
  });
}
function syncUrl() {
  const url = new URL(window.location.href);
  const set = (key, value, fallback) => {
    if (!value || value === fallback) url.searchParams.delete(key);
    else url.searchParams.set(key, value);
  };
  set("categoria", selectedCategory, "Todas");
  set("busca", searchTerm.trim(), "");
  set("preco", priceRange, "todas");
  set("ordem", sortMode, "padrao");
  history.replaceState(null, "", url);
}
async function loadProducts() {
  const fields = "id,title,category,description,price,image_url,image_urls,permalink,active";
  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/singelo_catalogo_instagram?select=${fields}&active=eq.true&order=category.asc,title.asc`,
    { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } });
  if (!response.ok) throw new Error("Não foi possível carregar o catálogo.");
  products = await response.json();
  render();
}
filters.forEach(button => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;
    syncUrl();
    render();
  });
});
if (!filters.some(button => button.dataset.category === selectedCategory)) selectedCategory = "Todas";
if (searchEl) {
  searchEl.value = searchTerm;
  searchEl.addEventListener("input", () => { searchTerm = searchEl.value; syncUrl(); render(); });
}
if (priceEl) {
  if ([...priceEl.options].some(option => option.value === priceRange)) priceEl.value = priceRange;
  else priceRange = "todas";
  priceEl.addEventListener("change", () => { priceRange = priceEl.value; syncUrl(); render(); });
}
if (sortEl) {
  if ([...sortEl.options].some(option => option.value === sortMode)) sortEl.value = sortMode;
  else sortMode = "padrao";
  sortEl.addEventListener("change", () => { sortMode = sortEl.value; syncUrl(); render(); });
}
loadProducts().catch(error => { statusEl.textContent = error.message || "Erro ao carregar catálogo."; });
