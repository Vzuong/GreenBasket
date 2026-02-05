// ===== Helpers =====
function money(v){
    return new Intl.NumberFormat("vi-VN").format(v) + "₫";
  }
  function qs(sel, root=document){ return root.querySelector(sel); }
  function qsa(sel, root=document){ return [...root.querySelectorAll(sel)]; }
  function getMonth(){ return String(new Date().getMonth()+1); }
  
  
  async function apiGet(path){
    const res = await fetch(`${API_BASE}${path}`);
    if(!res.ok) throw new Error(`API ${path} failed: ${res.status}`);
    return res.json();
  }
  
  async function apiPost(path, body){
    const res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if(!res.ok) {
      const t = await res.text();
      throw new Error(`API POST ${path} failed: ${res.status} ${t}`);
    }
    return res.json();
  }
  function escHtml(s=""){
    return String(s)
      .replaceAll("&","&amp;")
      .replaceAll("<","&lt;")
      .replaceAll(">","&gt;")
      .replaceAll('"',"&quot;")
      .replaceAll("'","&#039;");
  }
  
  // Ảnh đẹp theo tên + category (demo nhìn “xịn” ngay)
  function productImageUrl(p){
    const name = (p?.name || "").trim();
    const cat  = (p?.category || "").trim();
    const seed = encodeURIComponent((p?.id || name || "sp"));
    const q = encodeURIComponent(`${name} ${cat} organic fresh produce`);
    // Unsplash source (đẹp) + seed để đỡ bị đổi ảnh lung tung
    return `https://source.unsplash.com/600x450/?${q}&sig=${seed}`;
  }
  
  function productFallbackUrl(p){
    const seed = encodeURIComponent((p?.id || p?.name || "sp"));
    return `https://picsum.photos/seed/${seed}/600/450`;
  }
  
  // ===== Auth helpers =====
const AUTH_KEY = "gb_token_v1";
function getToken(){ return localStorage.getItem(AUTH_KEY) || ""; }
function setToken(t){ localStorage.setItem(AUTH_KEY, t); }
function clearToken(){ localStorage.removeItem(AUTH_KEY); }

async function apiPostAuth(path, body){
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(getToken() ? { "Authorization": "Bearer " + getToken() } : {})
    },
    body: JSON.stringify(body)
  });
  const text = await res.text();
  let data = null;
  try{ data = JSON.parse(text); }catch{ data = { raw:text }; }
  if(!res.ok) throw new Error(typeof data === "object" ? JSON.stringify(data) : String(data));
  return data;
}

async function apiPostWithToken(path, body){
  // dùng cho subscriptions create
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(getToken() ? { "Authorization": "Bearer " + getToken() } : {})
    },
    body: JSON.stringify(body)
  });
  const text = await res.text();
  let data = null;
  try{ data = JSON.parse(text); }catch{ data = { raw:text }; }
  if(!res.ok) throw new Error(typeof data === "object" ? JSON.stringify(data) : String(data));
  return data;
}

  async function apiPatch(path, body){
    const res = await fetch(`${API_BASE}${path}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if(!res.ok) {
      const t = await res.text();
      throw new Error(`API PATCH ${path} failed: ${res.status} ${t}`);
    }
    return res.json();
  }
  
  // hotfix: nếu code cũ còn gọi loadSeed(), trả về object rỗng để không crash
function loadSeed(){
    return { products: [], categories: [], farms: [] };
  }
  

  const API_BASE = "http://localhost:4000/api";

  // ===== Cart (localStorage) =====
  const CART_KEY = "gb_cart_v1";
  function readCart(){
    try{ return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); }
    catch{ return []; }
  }
  function writeCart(items){
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    updateCartBadge();
  }
  function addToCart(productId, qty=1){
    const cart = readCart();
    const it = cart.find(x => x.productId === productId);
    if(it) it.qty += qty; else cart.push({ productId, qty });
    writeCart(cart);
  }
  function cartCount(){
    return readCart().reduce((s,x)=>s+x.qty,0);
  }
  function updateCartBadge(){
    const el = qs("[data-cart-count]");
    if(el) el.textContent = cartCount();
  }
  
  // ===== Layout pieces =====
  function renderHeader(active=""){
    const isLoggedIn = !!getToken();
  
    return `
      <div class="topbar">
        <div class="container">
          <div class="row">
            <div class="left">
              <span class="badge"><span class="dot"></span> Giao hàng nhanh </span>
              <span>Hotline: 0364 034 205</span>
              <span class="small">GreenBasket • Kết nối nông trại hữu cơ</span>
            </div>
            <div class="right">
              ${
                isLoggedIn
                  ? `<button class="small" id="logoutBtn" style="background:none;border:none;cursor:pointer">
                       Đăng xuất
                     </button>`
                  : `
                     <a class="small" href="login.html">Đăng nhập</a>
                     <span class="small">/</span>
                     <a class="small" href="register.html">Đăng ký</a>
                    `
              }
            </div>
          </div>
        </div>
      </div>
  
      <div class="header">
        <div class="container">
          <div class="row">
            <a class="logo" href="index.html">
              <span class="logoMark"></span>
              <span>GreenBasket</span>
            </a>
            <div class="search">
              <input id="gbSearch" placeholder="Tìm rau củ, combo tuần, trang trại..." />
            </div>
            <a class="btn" href="cart.html">🛒 Giỏ hàng (<span data-cart-count>0</span>)</a>
          </div>
        </div>
      </div>
  
      <div class="nav">
        <div class="container">
          <div class="row">
            <a class="${active==="home"?"pill":""}" href="index.html">TRANG CHỦ</a>
            <a class="${active==="cat"?"pill":""}" href="category.html?cat=rau-huu-co">SẢN PHẨM</a>
            <a class="${active==="farms"?"pill":""}" href="farms.html">TRANG TRẠI</a>
            <a class="${active==="sub"?"pill":""}" href="subscription.html">COMBO TUẦN</a>
          </div>
        </div>
      </div>
    `;
  }
  
  
  function wireGlobalSearch(){
    const input = qs("#gbSearch");
    if(!input) return;
    input.addEventListener("keydown", (e)=>{
      if(e.key === "Enter"){
        const q = input.value.trim();
        if(!q) return;
        // chuyển sang category và tìm theo từ khóa
        location.href = `category.html?cat=rau-huu-co&q=${encodeURIComponent(q)}`;
      }
    });
  }
  
  // ===== Category page render =====
  function getParam(name){
    return new URLSearchParams(location.search).get(name) || "";
  }
  
  async function renderCategoryPage(){
    const root = qs("#app");
  
    // loading
    root.innerHTML = `
      ${renderHeader("cat")}
      <div class="main">
        <div class="container">
          <div class="card"><div class="bd small">Đang tải sản phẩm từ server...</div></div>
        </div>
      </div>
      ${renderFooter()}
    `;
  
    const cat = getParam("cat") || "rau-huu-co";
    const sub = getParam("sub") || "";        // rau-an-la / combo...
    const q = getParam("q") || "";
    const view = getParam("view") || "grid";
    const sort = getParam("sort") || "default";
    const priceFilter = getParam("price") || "";
    const brandFilter = getParam("brand") || "";
  
    const query = new URLSearchParams();
    if(sub) query.set("category", sub);
    if(q) query.set("q", q);
    if(brandFilter) query.set("brand", brandFilter);
  
    let items = [];
    try{
      items = await apiGet(`/products?${query.toString()}`);
    }catch(e){
      root.innerHTML = `
        ${renderHeader("cat")}
        <div class="main">
          <div class="container">
            <div class="card">
              <div class="hd">Lỗi gọi API</div>
              <div class="bd"><pre style="white-space:pre-wrap">${String(e)}</pre></div>
            </div>
          </div>
        </div>
        ${renderFooter()}
      `;
      return;
    }
  
    // lọc giá demo
    if(priceFilter){
      items = items.filter(p=>{
        const v = p.price;
        if(priceFilter==="under100") return v < 100000;
        if(priceFilter==="100-200") return v>=100000 && v<=200000;
        if(priceFilter==="200-300") return v>=200000 && v<=300000;
        if(priceFilter==="300-500") return v>=300000 && v<=500000;
        if(priceFilter==="500-1000") return v>=500000 && v<=1000000;
        if(priceFilter==="over1000") return v>1000000;
        return true;
      });
    }
  
    // sort
    if(sort==="az") items.sort((a,b)=>a.name.localeCompare(b.name,"vi"));
    if(sort==="za") items.sort((a,b)=>b.name.localeCompare(a.name,"vi"));
    if(sort==="priceAsc") items.sort((a,b)=>a.price-b.price);
    if(sort==="priceDesc") items.sort((a,b)=>b.price-a.price);
  
    const title = "Rau, củ, quả hữu cơ";
  
    const productCard = (p) => `
      <div class="card product">
        <div class="img"><span>${p.image_text || "SP"}</span></div>
        <div class="info">
          <p class="name">${p.name}</p>
          <div class="priceRow">
            <span class="price">${money(p.price)}</span>
            <button class="btn primary" data-add="${p.id}">Thêm</button>
          </div>
          <div class="metaRow">
            <span class="tag">${p.brand}</span>
            <span class="tag">Hạn dùng: ${p.expiry_days} ngày</span>
            <span class="tag">Tồn kho: ${p.stock}</span>
            ${p.is_subscription ? `<span class="tag brand">Combo tuần</span>` : ``}
          </div>
          <div class="small" style="margin-top:8px;color:var(--muted)">
            Farm: <b>${p.farm_name}</b> • ${p.farm_location}
          </div>
        </div>
      </div>
    `;
  
    root.innerHTML = `
      ${renderHeader("cat")}
      <div class="main">
        <div class="container">
          <div class="breadcrumb">
            <a href="index.html">Trang chủ</a> <span>›</span> <span>${title}</span>
          </div>
          <div class="h1">${title}</div>
  
          <div class="layout">
            <div class="card filters">
              <div class="hd">Bộ lọc</div>
              <div class="bd">
                <div class="group">
                  <div class="title">Nhóm sản phẩm</div>
                  <a href="category.html?cat=${cat}&sub=rau-an-la">Rau ăn lá</a>
                  <a href="category.html?cat=${cat}&sub=rau-an-cu">Rau ăn củ</a>
                  <a href="category.html?cat=${cat}&sub=combo">COMBO tuần</a>
                </div>
              </div>
            </div>
  
            <div class="card">
              <div class="bd">
                <div class="toolbar">
                  <div class="left">
                    <label>Sắp xếp:</label>
                    <select id="sortSel">
                      <option value="default">Mặc định</option>
                      <option value="az">A → Z</option>
                      <option value="za">Z → A</option>
                      <option value="priceAsc">Giá tăng dần</option>
                      <option value="priceDesc">Giá giảm dần</option>
                    </select>
                  </div>
                  <div class="toggle">
                    <button id="gridBtn" class="${view==="grid"?"active":""}" type="button">Lưới</button>
                    <button id="listBtn" class="${view==="list"?"active":""}" type="button">Danh sách</button>
                  </div>
                </div>
  
                <div style="margin-top:14px" class="${view==="list"?"list":""}">
                  <div class="${view==="grid"?"grid":""}">
                    ${items.map(productCard).join("") || `<div class="small">Không có sản phẩm.</div>`}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      ${renderFooter()}
    `;
  
    // bind
    const sortSel = qs("#sortSel");
    sortSel.value = sort;
    sortSel.onchange = ()=> navWith({ sort: sortSel.value });
  
    qs("#gridBtn").onclick = ()=> navWith({ view:"grid" });
    qs("#listBtn").onclick = ()=> navWith({ view:"list" });
  
    qsa("[data-add]").forEach(btn=>{
      btn.onclick = ()=>{
        addToCart(btn.getAttribute("data-add"), 1);
        btn.textContent = "Đã thêm ✓";
        setTimeout(()=>btn.textContent="Thêm", 700);
      };
    });
  
    wireGlobalSearch();
    updateCartBadge();
  
    function navWith(patch){
      const url = new URL(location.href);
      Object.entries(patch).forEach(([k,v])=>{
        if(!v) url.searchParams.delete(k);
        else url.searchParams.set(k, v);
      });
      location.href = url.toString();
    }
  }
  
  
  function renderCategoryPage(){
    const seed = loadSeed();
    const cat = getParam("cat") || "rau-huu-co";
    const sub = getParam("sub") || ""; // optional sub-category id
    const q = (getParam("q") || "").toLowerCase();
    const view = getParam("view") || "grid";
    const sort = getParam("sort") || "default";
  
    const parent = seed.categories.find(c => c.id === cat) || seed.categories[0];
    const subcats = parent.children || [];
    const month = getMonth();
  
    // filter state
    const priceFilter = getParam("price"); // under100 | 100-200 | 200-300 | 300-500 | 500-1000 | over1000
    const brandFilter = getParam("brand");
  
    let items = seed.products.slice();
  
    // only show products in this parent category's children OR combo/week
    const allowedSubcatIds = new Set(subcats.map(x=>x.id));
    items = items.filter(p => allowedSubcatIds.has(p.category));
  
    if(sub) items = items.filter(p => p.category === sub);
    if(q) items = items.filter(p => p.name.toLowerCase().includes(q));
  
    if(brandFilter) items = items.filter(p => p.brand === brandFilter);
  
    if(priceFilter){
      const price = p => p.price;
      items = items.filter(p=>{
        const v = price(p);
        if(priceFilter==="under100") return v < 100000;
        if(priceFilter==="100-200") return v>=100000 && v<=200000;
        if(priceFilter==="200-300") return v>=200000 && v<=300000;
        if(priceFilter==="300-500") return v>=300000 && v<=500000;
        if(priceFilter==="500-1000") return v>=500000 && v<=1000000;
        if(priceFilter==="over1000") return v>1000000;
        return true;
      });
    }
  
    // sort
    if(sort==="az") items.sort((a,b)=>a.name.localeCompare(b.name,"vi"));
    if(sort==="za") items.sort((a,b)=>b.name.localeCompare(a.name,"vi"));
    if(sort==="priceAsc") items.sort((a,b)=>a.price-b.price);
    if(sort==="priceDesc") items.sort((a,b)=>b.price-a.price);
    if(sort==="newest") items.sort((a,b)=> (b.id.localeCompare(a.id)));
  
    const title = parent.name;
  
    const filtersHtml = `
      <div class="card filters">
        <div class="hd">Danh mục</div>
        <div class="bd">
          <div class="group">
            <div class="title">${parent.name}</div>
            ${subcats.map(sc=>`
              <a href="category.html?cat=${parent.id}&sub=${sc.id}">
                ${sc.name}
              </a>
            `).join("")}
          </div>
  
          <div class="hr"></div>
  
          <div class="group">
            <div class="title">Giá sản phẩm</div>
            ${[
              ["under100","Giá dưới 100.000đ"],
              ["100-200","100.000đ - 200.000đ"],
              ["200-300","200.000đ - 300.000đ"],
              ["300-500","300.000đ - 500.000đ"],
              ["500-1000","500.000đ - 1.000.000đ"],
              ["over1000","Giá trên 1.000.000đ"]
            ].map(([k,lab])=>`
              <label class="checkrow">
                <input type="radio" name="price" ${priceFilter===k?"checked":""} data-price="${k}"/>
                <span>${lab}</span>
              </label>
            `).join("")}
            <button class="btn" id="clearPrice" type="button">Bỏ lọc giá</button>
          </div>
  
          <div class="hr"></div>
  
          <div class="group">
            <div class="title">Thương hiệu</div>
            ${seed.brands.map(b=>`
              <label class="checkrow">
                <input type="radio" name="brand" ${brandFilter===b?"checked":""} data-brand="${b}"/>
                <span>${b}</span>
              </label>
            `).join("")}
            <button class="btn" id="clearBrand" type="button">Bỏ lọc thương hiệu</button>
          </div>
  
          <div class="hr"></div>
  
          <div class="group">
            
            <div class="small">
              • Có hiển thị <b>mùa vụ</b>, <b>hạn dùng</b>, <b>tồn kho</b><br/>
              • COMBO tuần sẽ dùng cho <b>subscription</b> (làm ở phần sau)
            </div>
          </div>
        </div>
      </div>
    `;
  
    const productCard = (p) => {
      const inSeason = p.season.includes(month);
      const expiryTag = p.expiryDays <= 3 ? `<span class="tag danger">Hạn dùng: ${p.expiryDays} ngày</span>`
                      : p.expiryDays <= 5 ? `<span class="tag warn">Hạn dùng: ${p.expiryDays} ngày</span>`
                      : `<span class="tag">Hạn dùng: ${p.expiryDays} ngày</span>`;
      const seasonTag = inSeason
        ? `<span class="tag brand">Đang mùa</span>`
        : `<span class="tag warn">Trái mùa</span>`;
      const stockTag = p.stock <= 5
        ? `<span class="tag danger">Tồn kho: ${p.stock}</span>`
        : `<span class="tag">Tồn kho: ${p.stock}</span>`;
  
      return `
        <div class="card product">
          <div class="img"><span>${p.imageText}</span></div>
          <div class="info">
            <p class="name">${p.name}</p>
            <div class="priceRow">
              <span class="price">${money(p.price)}</span>
              <button class="btn primary" data-add="${p.id}">Thêm</button>
            </div>
            <div class="metaRow">
              ${seasonTag}
              ${expiryTag}
              ${stockTag}
              ${p.isSubscription ? `<span class="tag brand">Combo tuần</span>` : ``}
            </div>
            <div class="small" style="margin-top:8px">Thương hiệu: <b>${p.brand}</b></div>
          </div>
        </div>
      `;
    };
  
    const productsHtml = `
      <div class="card">
        <div class="bd">
          <div class="toolbar">
            <div class="left">
              <label>Sắp xếp:</label>
              <select id="sortSel">
                <option value="default">Mặc định</option>
                <option value="az">A → Z</option>
                <option value="za">Z → A</option>
                <option value="priceAsc">Giá tăng dần</option>
                <option value="priceDesc">Giá giảm dần</option>
                <option value="newest">Hàng mới nhất</option>
              </select>
              ${q ? `<span class="tag">Từ khóa: ${q}</span>` : ``}
              ${sub ? `<span class="tag">Nhóm: ${sub}</span>` : ``}
            </div>
            <div class="toggle">
              <button id="gridBtn" class="${view==="grid"?"active":""}" type="button">Lưới</button>
              <button id="listBtn" class="${view==="list"?"active":""}" type="button">Danh sách</button>
            </div>
          </div>
  
          <div style="margin-top:14px" class="${view==="list"?"list":""}">
            <div class="${view==="grid"?"grid":""}">
              ${items.map(productCard).join("") || `<div class="small">Không có sản phẩm phù hợp bộ lọc.</div>`}
            </div>
          </div>
  
          <div class="small" style="margin-top:14px;color:var(--muted)">
            Demo này mô phỏng đúng kiểu trang danh mục (grid + sort + filter sidebar) như trang em đưa. :contentReference[oaicite:1]{index=1}
          </div>
        </div>
      </div>
    `;
  
    const root = qs("#app");
    root.innerHTML = `
      ${renderHeader("cat")}
      <div class="main">
        <div class="container">
          <div class="breadcrumb">
            <a href="index.html">Trang chủ</a> <span>›</span> <span>${title}</span>
          </div>
          <div class="h1">${title}</div>
  
          <div class="layout">
            <div>${filtersHtml}</div>
            <div>${productsHtml}</div>
          </div>
        </div>
      </div>
      ${renderFooter()}
    `;
  
    // set controls
    const sortSel = qs("#sortSel");
    sortSel.value = sort;
  
    sortSel.addEventListener("change", ()=>{
      navWith({ sort: sortSel.value });
    });
  
    qs("#gridBtn").addEventListener("click", ()=>navWith({ view:"grid" }));
    qs("#listBtn").addEventListener("click", ()=>navWith({ view:"list" }));
  
    qsa("[data-add]").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        addToCart(btn.getAttribute("data-add"), 1);
        btn.textContent = "Đã thêm ✓";
        setTimeout(()=>btn.textContent="Thêm", 700);
      });
    });
  
    // filters
    qsa("input[data-price]").forEach(r=>{
      r.addEventListener("change", ()=> navWith({ price: r.getAttribute("data-price") }));
    });
    qsa("input[data-brand]").forEach(r=>{
      r.addEventListener("change", ()=> navWith({ brand: r.getAttribute("data-brand") }));
    });
    qs("#clearPrice").addEventListener("click", ()=> navWith({ price:"" }));
    qs("#clearBrand").addEventListener("click", ()=> navWith({ brand:"" }));
  
    wireGlobalSearch();
    updateCartBadge();
  
    function navWith(patch){
      const url = new URL(location.href);
      Object.entries(patch).forEach(([k,v])=>{
        if(!v) url.searchParams.delete(k);
        else url.searchParams.set(k, v);
      });
      location.href = url.toString();
    }
  }
  
  function renderFooter(){
    return `
      <div class="footer">
        <div class="container">
          <div class="cols">
            <div>
              <h3>GreenBasket</h3>
              <p>Kết nối trang trại hữu cơ với người tiêu dùng thành thị.</p>
              <p class="small">GreenBasket – Giải pháp kết nối nông trại hữu cơ với người tiêu dùng.
</p>
            </div>
            <div>
              <h3>Danh mục</h3>
              <p><a href="category.html?cat=rau-huu-co">Rau củ hữu cơ</a></p>
              <p><a href="subscription.html">Combo tuần</a></p>
            </div>
            <div>
              <h3>Liên hệ</h3>
              <p>Hotline: 0364 034 205</p>
              <p>TP.Thái Nguyên</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }
  
  // ===== Home page minimal =====
  function renderHomePage(){
    const root = qs("#app");
    root.innerHTML = `
      ${renderHeader("home")}
      <div class="main">
        <div class="container">
          <div class="h1">Đi chợ hữu cơ dễ hơn với GreenBasket</div>
  
          <div class="card">
            <div class="bd">
             
  
              <div style="display:flex;gap:12px;flex-wrap:wrap">
                <a class="btn primary" href="category.html?cat=rau-huu-co&sub=rau-an-la">Mua rau ăn lá</a>
                <a class="btn" href="category.html?cat=rau-huu-co&sub=rau-an-cu">Mua rau ăn củ</a>
                <a class="btn" href="category.html?cat=rau-huu-co&sub=combo">Combo tuần (Subscription)</a>
                <a class="btn" href="cart.html">Giỏ hàng</a>
                <a class="btn" href="subscription.html">Đặt định kỳ</a>
              </div>
            </div>
          </div>
  
          <div class="card" style="margin-top:14px">
           <div class="hd">Vì sao chọn GreenBasket?</div>
<div class="bd">
  <ul style="line-height:1.8;padding-left:18px">
    <li>Rau củ hữu cơ được cung cấp trực tiếp từ các trang trại uy tín.</li>
    <li>Sản phẩm tươi mỗi ngày, có thông tin hạn sử dụng rõ ràng.</li>
    <li>Đặt mua linh hoạt theo sản phẩm lẻ hoặc combo giao định kỳ.</li>
    <li>Phù hợp cho gia đình, người bận rộn tại khu vực thành thị.</li>
  </ul>
</div>

          </div>
        </div>
      </div>
      ${renderFooter()}
    `;
  
    wireGlobalSearch();
    updateCartBadge();
    const lo = document.getElementById("logoutBtn");
if(lo){
  lo.onclick = ()=>{
    clearToken();
    alert("Đã đăng xuất");
    location.href = "index.html";
  };
}

  }
  
  
  // ===== Cart page render (full) =====
function renderCartPage(){
    const seed = loadSeed();
    const root = qs("#app");
    root.innerHTML = `
      ${renderHeader("cat")}
      <div class="main">
        <div class="container">
          <div class="breadcrumb">
            <a href="index.html">Trang chủ</a> <span>›</span> <span>Giỏ hàng</span>
          </div>
          <div class="h1">Giỏ hàng</div>
  
          <div class="layout" style="grid-template-columns: 1fr 360px">
            <div class="card">
              <div class="hd">Danh sách sản phẩm</div>
              <div class="bd" id="cartList"></div>
            </div>
  
            <div class="card">
              <div class="hd">Tóm tắt</div>
              <div class="bd" id="cartSummary"></div>
            </div>
          </div>
  
          <div class="card" style="margin-top:14px">
            <div class="hd">Thanh toán</div>
            <div class="bd" id="checkoutBox"></div>
          </div>
        </div>
      </div>
      ${renderFooter()}
    `;
  
    wireGlobalSearch();
    updateCartBadge();
  
    // ===== render content =====
    const listEl = qs("#cartList");
    const sumEl  = qs("#cartSummary");
    const payEl  = qs("#checkoutBox");
  
    function getProduct(id){
      return seed.products.find(p=>p.id===id);
    }
  
    function calc(){
      const cart = readCart();
      let lines = [];
      let subtotal = 0;
  
      for(const c of cart){
        const p = getProduct(c.productId);
        if(!p) continue;
        const line = p.price * c.qty;
        subtotal += line;
        lines.push({ c, p, line });
      }
  
      // demo phí giao hàng: miễn phí nếu >= 300k, còn lại 25k
      const shipping = subtotal >= 300000 || subtotal===0 ? 0 : 25000;
  
      // demo tuyến giao hàng (mock): đơn giản hóa, hiển thị text để thầy thấy có ý tưởng “tối ưu tuyến”
    
  
      const total = subtotal + shipping;
  
      return { lines, subtotal, shipping, total };
    }
  
    function render(){
      const cart = readCart();
      const { lines, subtotal, shipping, total } = calc();
  
      if(cart.length === 0){
        listEl.innerHTML = `
          <div class="small">Giỏ hàng đang trống.</div>
          <div style="margin-top:10px">
            <a class="btn primary" href="category.html?cat=rau-huu-co">Đi mua hàng</a>
          </div>
        `;
        sumEl.innerHTML = `
          <div class="small">Chưa có sản phẩm để tính toán.</div>
        `;
        payEl.innerHTML = `
          <div class="small">Thêm sản phẩm vào giỏ để thanh toán.</div>
        `;
        return;
      }
  
      listEl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:12px">
          ${lines.map(({c,p,line})=>`
            <div class="card" style="box-shadow:none">
              <div class="bd" style="display:grid;grid-template-columns: 120px 1fr; gap:12px; align-items:center">
                <div class="img" style="height:90px;border-radius:12px;overflow:hidden;background:#f3f4f6;display:flex;align-items:center;justify-content:center">
                  <span style="color:#9ca3af;font-weight:800">${p.imageText || "SP"}</span>
                </div>
                <div>
                  <div style="font-weight:900">${p.name}</div>
                  <div class="small" style="margin-top:4px">
                    Hạn dùng: <b>${p.expiryDays} ngày</b> • Tồn kho: <b>${p.stock}</b> • Thương hiệu: <b>${p.brand}</b>
                  </div>
  
                  <div style="display:flex;gap:10px;align-items:center;justify-content:space-between;margin-top:10px;flex-wrap:wrap">
                    <div class="price"><span>${money(p.price)}</span> <span class="small">x</span> <b>${c.qty}</b></div>
  
                    <div style="display:flex;gap:8px;align-items:center">
                      <button class="btn" data-dec="${p.id}" type="button">-</button>
                      <span style="min-width:34px;text-align:center;font-weight:800">${c.qty}</span>
                      <button class="btn" data-inc="${p.id}" type="button">+</button>
                      <button class="btn" data-rm="${p.id}" type="button">Xóa</button>
                    </div>
                  </div>
  
                  <div class="small" style="margin-top:8px;color:var(--muted)">
                    Thành tiền: <b>${money(line)}</b>
                  </div>
                </div>
              </div>
            </div>
          `).join("")}
        </div>
        <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn" id="clearCart" type="button">Xóa hết giỏ</button>
          <a class="btn primary" href="category.html?cat=rau-huu-co">Mua thêm</a>
        </div>
      `;
  
      sumEl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:10px">
          <div style="display:flex;justify-content:space-between;gap:10px">
            <span>Tạm tính</span><b>${money(subtotal)}</b>
          </div>
          <div style="display:flex;justify-content:space-between;gap:10px">
            <span>Phí giao </span><b>${money(shipping)}</b>
          </div>
          
          <div class="hr"></div>
          <div style="display:flex;justify-content:space-between;gap:10px;font-size:18px">
            <span>Tổng</span><b>${money(total)}</b>
          </div>
          
        </div>
      `;
  
      payEl.innerHTML = `
       
  
        <div style="display:grid;grid-template-columns:1fr 1fr; gap:12px">
          <div>
            <div class="small">Họ tên</div>
            <input id="ckName" style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line)" placeholder="VD: Nguyễn Văn A" />
          </div>
          <div>
            <div class="small">SĐT</div>
            <input id="ckPhone" style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line)" placeholder="VD: 09xxxxxxxx" />
          </div>
          <div style="grid-column:1 / -1">
            <div class="small">Địa chỉ giao</div>
            <input id="ckAddr" style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line)" placeholder="VD: Quận 1, TP.HCM" />
          </div>
          <div style="grid-column:1 / -1">
            <div class="small">Phương thức thanh toán</div>
            <select id="ckPay" style="width:100%">
              <option value="cod">COD (nhận hàng trả tiền)</option>
              <option value="card">Thẻ </option>
              <option value="wallet">Ví điện tử </option>
            </select>
          </div>
        </div>
  
        <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;align-items:center">
          <button class="btn primary" id="placeOrder" type="button">Đặt hàng</button>
          <span class="small" id="payMsg"></span>
        </div>
      `;
  
      // bind buttons
      qsa("[data-inc]").forEach(b=>b.onclick=()=>changeQty(b.getAttribute("data-inc"), +1));
      qsa("[data-dec]").forEach(b=>b.onclick=()=>changeQty(b.getAttribute("data-dec"), -1));
      qsa("[data-rm]").forEach(b=>b.onclick=()=>removeItem(b.getAttribute("data-rm")));
      qs("#clearCart").onclick = ()=>{ writeCart([]); render(); };
  
      qs("#placeOrder").onclick = ()=>{
        const name = qs("#ckName").value.trim();
        const phone = qs("#ckPhone").value.trim();
        const addr = qs("#ckAddr").value.trim();
        const pay = qs("#ckPay").value;
  
        const msg = qs("#payMsg");
        msg.style.color = "";
  
        if(!name || !phone || !addr){
          msg.textContent = "Thiếu thông tin. Điền đủ Họ tên, SĐT, Địa chỉ.";
          msg.style.color = "#b45309";
          return;
        }
        // demo kiểm tra sđt cơ bản
        if(!/^\d{9,11}$/.test(phone.replace(/\s+/g,""))){
          msg.textContent = "SĐT không hợp lệ.";
          msg.style.color = "#b45309";
          return;
        }
  
        msg.textContent = `✅ Đặt hàng thành công • Thanh toán: ${pay.toUpperCase()} • Tổng: ${money(total)}`;
        msg.style.color = "#166534";
  
        // clear cart after demo order
        writeCart([]);
        render();
      };
    }
  
    function changeQty(productId, delta){
      const cart = readCart();
      const it = cart.find(x=>x.productId===productId);
      if(!it) return;
      it.qty += delta;
      if(it.qty <= 0){
        writeCart(cart.filter(x=>x.productId!==productId));
      }else{
        writeCart(cart);
      }
      render();
    }
  
    function removeItem(productId){
      writeCart(readCart().filter(x=>x.productId!==productId));
      render();
    }
  
    render();
  }
  
  // ===== Subscription (combo tuần) =====
const SUB_KEY = "gb_subscriptions_v1";

function readSubs(){
  try{ return JSON.parse(localStorage.getItem(SUB_KEY) || "[]"); }
  catch{ return []; }
}
function writeSubs(list){
  localStorage.setItem(SUB_KEY, JSON.stringify(list));
}

function fmtDate(d){
  const x = new Date(d);
  const dd = String(x.getDate()).padStart(2,"0");
  const mm = String(x.getMonth()+1).padStart(2,"0");
  const yy = x.getFullYear();
  return `${dd}/${mm}/${yy}`;
}
function isoToday(){
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth()+1).padStart(2,"0");
  const dd = String(d.getDate()).padStart(2,"0");
  return `${yyyy}-${mm}-${dd}`;
}

// day mapping (0=Sun ... 6=Sat)
const DOW_LABEL = {
  1:"Thứ 2", 2:"Thứ 3", 3:"Thứ 4", 4:"Thứ 5", 5:"Thứ 6", 6:"Thứ 7", 0:"Chủ nhật"
};

function nextOccurrences(startISO, selectedDows, count=4){
  // selectedDows: array of numbers 0..6
  const out = [];
  const start = new Date(startISO + "T00:00:00");
  const dows = [...new Set(selectedDows.map(Number))].sort((a,b)=>a-b);

  if(dows.length === 0) return out;

  // từ ngày start, tìm các ngày khớp dow, lấy đủ count
  let cur = new Date(start);
  let safety = 0;
  while(out.length < count && safety < 400){
    if(dows.includes(cur.getDay())){
      out.push(new Date(cur));
    }
    cur.setDate(cur.getDate()+1);
    safety++;
  }
  return out;
}

function renderSubscriptionPage(){
  const seed = loadSeed();
  const root = qs("#app");

  // lấy các combo: isSubscription hoặc category == "combo"
  const combos = seed.products.filter(p => p.isSubscription || p.category === "combo");

  root.innerHTML = `
    ${renderHeader("sub")}
    <div class="main">
      <div class="container">
        <div class="breadcrumb">
          <a href="index.html">Trang chủ</a> <span>›</span> <span>Combo tuần (Subscription)</span>
        </div>

        <div class="h1">Combo tuần • Đặt định kỳ</div>

        <div class="layout" style="grid-template-columns: 1fr 420px">
          <div class="card">
            <div class="hd">Chọn gói Combo</div>
            <div class="bd">
              <div class="grid" id="comboGrid" style="grid-template-columns: repeat(2, 1fr)"></div>
              <div class="small" style="margin-top:10px;color:var(--muted)">
                Gói combo là đặc thù ngành hàng nông sản (subscription). Đại ca dùng để trình chiếu là đủ “đúng bài”.
              </div>
            </div>
          </div>

          <div class="card">
            <div class="hd">Thiết lập lịch giao</div>
            <div class="bd" id="subFormBox"></div>
          </div>
        </div>

        <div class="card" style="margin-top:14px">
          <div class="hd">Subscription của bạn</div>
          <div class="bd" id="subListBox"></div>
        </div>
      </div>
    </div>
    ${renderFooter()}
  `;

  wireGlobalSearch();
  updateCartBadge();

  const grid = qs("#comboGrid");
  const formBox = qs("#subFormBox");
  const listBox = qs("#subListBox");

  let selectedComboId = combos[0]?.id || "";

  function comboCard(p){
    return `
      <div class="card product" style="box-shadow:none;cursor:pointer" data-pick="${p.id}">
       <div class="img" style="height:140px">
  <img
    loading="lazy"
    src="${p.image_url || productImageUrl(p)}"
    alt="${escHtml(p.name)}"
    onerror="this.onerror=null;this.src='${productFallbackUrl(p)}';"
    style="width:100%;height:100%;object-fit:cover"
  />
</div>

        <div class="info">
          <p class="name">${p.name}</p>
          <div class="priceRow">
            <span class="price">${money(p.price)}</span>
            <span class="tag brand">Combo tuần</span>
          </div>
          <div class="metaRow" style="margin-top:10px">
            <span class="tag">Hạn dùng: ${p.expiryDays} ngày</span>
            <span class="tag">Tồn kho: ${p.stock}</span>
          </div>
        </div>
      </div>
    `;
  }

  function renderGrid(){
    grid.innerHTML = combos.map(comboCard).join("") || `<div class="small">Chưa có combo trong dữ liệu.</div>`;
    qsa("[data-pick]").forEach(el=>{
      el.addEventListener("click", ()=>{
        selectedComboId = el.getAttribute("data-pick");
        renderForm();
      });
    });
  }

  function renderForm(){
    const p = combos.find(x=>x.id===selectedComboId);
    if(!p){
      formBox.innerHTML = `<div class="small">Chọn một combo để thiết lập.</div>`;
      return;
    }

    formBox.innerHTML = `
      <div style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap">
        <div>
          <div class="small" style="color:var(--muted)">Gói đang chọn</div>
          <div style="font-weight:900">${p.name}</div>
          <div class="small">Giá/tuần: <b>${money(p.price)}</b></div>
        </div>
        <button class="btn" id="addComboToCart" type="button">Thêm 1 lần vào giỏ</button>
      </div>

      <div class="hr"></div>

      <div class="small" style="margin-bottom:8px;color:var(--muted)">
        Chọn ngày trong tuần để giao định kỳ (VD: Thứ 2 & Thứ 5).
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap">
        ${[1,2,3,4,5,6,0].map(d=>`
          <label class="checkrow" style="margin:0">
            <input type="checkbox" class="dow" value="${d}">
            <span>${DOW_LABEL[d]}</span>
          </label>
        `).join("")}
      </div>

      <div class="hr"></div>

      <div style="display:grid;grid-template-columns:1fr;gap:12px">
        <div>
          <div class="small">Ngày bắt đầu</div>
          <input id="subStart" type="date" value="${isoToday()}"
            style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line)" />
        </div>

        <div>
          <div class="small">Ghi chú (tuỳ chọn)</div>
          <input id="subNote" placeholder="VD: Giao giờ hành chính"
            style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line)" />
        </div>
      </div>

      <div class="hr"></div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
        <button class="btn primary" id="createSub" type="button">Tạo Subscription</button>
        <span class="small" id="subMsg"></span>
      </div>

      <div class="card" style="margin-top:12px;box-shadow:none">
        <div class="bd">
          <div style="font-weight:900;margin-bottom:6px">Lịch giao dự kiến (4 lần tới)</div>
          <div class="small" id="previewBox" style="color:var(--muted)"></div>
        </div>
      </div>
    `;

    // add one-time to cart
    qs("#addComboToCart").onclick = ()=>{
      addToCart(p.id, 1);
    };

    const msg = qs("#subMsg");
    const startEl = qs("#subStart");
    const previewBox = qs("#previewBox");

    function updatePreview(){
      const startISO = startEl.value || isoToday();
      const dows = qsa(".dow").filter(x=>x.checked).map(x=>Number(x.value));
      const next4 = nextOccurrences(startISO, dows, 4);

      if(dows.length === 0){
        previewBox.innerHTML = `Chưa chọn ngày giao trong tuần.`;
        return;
      }
      if(next4.length === 0){
        previewBox.innerHTML = `Không tính được lịch giao .`;
        return;
      }
      previewBox.innerHTML = next4.map(d=>`• ${DOW_LABEL[d.getDay()]} — <b>${fmtDate(d)}</b>`).join("<br/>");
    }

    qsa(".dow").forEach(chk=>chk.onchange = updatePreview);
    startEl.onchange = updatePreview;
    updatePreview();

    qs("#createSub").onclick = ()=>{
      msg.style.color = "";
      msg.textContent = "";

      const startISO = startEl.value || isoToday();
      const dows = qsa(".dow").filter(x=>x.checked).map(x=>Number(x.value));
      const note = qs("#subNote").value.trim();

      if(dows.length === 0){
        msg.textContent = "Chọn ít nhất 1 ngày giao/tuần.";
        msg.style.color = "#b45309";
        return;
      }

      const sub = {
        id: "sub_" + Math.random().toString(16).slice(2),
        comboId: p.id,
        createdAt: new Date().toISOString(),
        startDate: startISO,
        dows,
        note,
        status: "active" // active | paused | canceled
      };

      const list = readSubs();
      list.unshift(sub);
      writeSubs(list);

      msg.textContent = "✅ Tạo subscription thành công .";
      msg.style.color = "#166534";

      renderSubList();
    };
  }

  function renderSubList(){
    const list = readSubs();
    if(list.length === 0){
      listBox.innerHTML = `
        <div class="small">Chưa có subscription nào. Tạo ở khung bên phải.</div>
      `;
      return;
    }

    listBox.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px">
        ${list.map(s=>{
          const p = combos.find(x=>x.id===s.comboId) || seed.products.find(x=>x.id===s.comboId);
          const label = p ? p.name : s.comboId;
          const next4 = s.status==="active" ? nextOccurrences(s.startDate, s.dows, 4) : [];
          const nextHtml = (s.status==="active" && next4.length)
            ? next4.map(d=>`${DOW_LABEL[d.getDay()]} ${fmtDate(d)}`).join(" • ")
            : (s.status==="paused" ? "Đang tạm dừng" : "Đã hủy");

          const statusTag = s.status==="active"
            ? `<span class="tag brand">ACTIVE</span>`
            : s.status==="paused"
              ? `<span class="tag warn">PAUSED</span>`
              : `<span class="tag danger">CANCELED</span>`;

          return `
            <div class="card" style="box-shadow:none">
              <div class="bd" style="display:flex;gap:12px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap">
                <div style="min-width:240px">
                  <div style="font-weight:900">${label} ${statusTag}</div>
                  <div class="small" style="margin-top:6px">
                    Bắt đầu: <b>${fmtDate(s.startDate)}</b> • Ngày giao: <b>${s.dows.map(d=>DOW_LABEL[d]).join(", ")}</b>
                  </div>
                  <div class="small" style="margin-top:6px;color:var(--muted)">
                    Lịch tới: <b>${nextHtml}</b>
                  </div>
                  ${s.note ? `<div class="small" style="margin-top:6px">Ghi chú: ${s.note}</div>` : ``}
                </div>

                <div style="display:flex;gap:10px;flex-wrap:wrap">
                  ${s.status!=="canceled" ? `
                    <button class="btn" data-toggle="${s.id}" type="button">
                      ${s.status==="active" ? "Tạm dừng" : "Kích hoạt"}
                    </button>
                  ` : ``}
                  ${s.status!=="canceled" ? `
                    <button class="btn" data-cancel="${s.id}" type="button">Hủy</button>
                  ` : ``}
                  <button class="btn primary" data-add-cart="${s.comboId}" type="button">Thêm 1 lần vào giỏ</button>
                </div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    qsa("[data-toggle]").forEach(b=>{
      b.onclick = ()=>{
        const id = b.getAttribute("data-toggle");
        const list = readSubs();
        const s = list.find(x=>x.id===id);
        if(!s) return;
        s.status = (s.status==="active") ? "paused" : "active";
        writeSubs(list);
        renderSubList();
      };
    });

    qsa("[data-cancel]").forEach(b=>{
      b.onclick = ()=>{
        const id = b.getAttribute("data-cancel");
        const list = readSubs();
        const s = list.find(x=>x.id===id);
        if(!s) return;
        s.status = "canceled";
        writeSubs(list);
        renderSubList();
      };
    });

    qsa("[data-add-cart]").forEach(b=>{
      b.onclick = ()=>{
        const pid = b.getAttribute("data-add-cart");
        addToCart(pid, 1);
      };
    });
  }

  renderGrid();
  renderForm();
  renderSubList();
}

// ===== Subscription page (API + MySQL) =====
function nextOccurrencesLocal(startISO, selectedDows, count=4){
    const out = [];
    const start = new Date(startISO + "T00:00:00");
    const dows = [...new Set(selectedDows.map(Number))].sort((a,b)=>a-b);
    if(dows.length === 0) return out;
  
    let cur = new Date(start);
    let safety = 0;
    while(out.length < count && safety < 400){
      if(dows.includes(cur.getDay())) out.push(new Date(cur));
      cur.setDate(cur.getDate()+1);
      safety++;
    }
    return out;
  }
  const DOW_LABEL_LOCAL = {1:"Thứ 2",2:"Thứ 3",3:"Thứ 4",4:"Thứ 5",5:"Thứ 6",6:"Thứ 7",0:"Chủ nhật"};
  function fmtDateLocal(d){
    const x = new Date(d);
    const dd = String(x.getDate()).padStart(2,"0");
    const mm = String(x.getMonth()+1).padStart(2,"0");
    const yy = x.getFullYear();
    return `${dd}/${mm}/${yy}`;
  }
  function isoTodayLocal(){
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth()+1).padStart(2,"0");
    const dd = String(d.getDate()).padStart(2,"0");
    return `${yyyy}-${mm}-${dd}`;
  }
  
  async function renderSubscriptionPage(){
    const root = qs("#app");
    root.innerHTML = `
      ${renderHeader("sub")}
      <div class="main"><div class="container">
        <div class="breadcrumb"><a href="index.html">Trang chủ</a> <span>›</span> <span>Combo tuần (Subscription)</span></div>
        <div class="h1">Combo tuần • Đặt định kỳ</div>
  
        <div class="layout" style="grid-template-columns: 1fr 420px">
          <div class="card">
            <div class="hd">Chọn gói Combo</div>
            <div class="bd">
              <div class="grid" id="comboGrid" style="grid-template-columns: repeat(2, 1fr)"></div>
             <div class="small" style="margin-top:10px;color:var(--muted)">
  Các combo được tuyển chọn từ rau củ tươi theo mùa, giao định kỳ hàng tuần.
</div>

            </div>
          </div>
  
          <div class="card">
            <div class="hd">Thiết lập lịch giao</div>
            <div class="bd" id="subFormBox"></div>
          </div>
        </div>
  
        <div class="card" style="margin-top:14px">
          <div class="hd">Đơn giao hàng định kỳ của bạn
</div>
          <div class="bd" id="subListBox"></div>
        </div>
      </div></div>
      ${renderFooter()}
    `;
    wireGlobalSearch();
    updateCartBadge();
    const lo = document.getElementById("logoutBtn");
if(lo){
  lo.onclick = ()=>{
    clearToken();
    alert("Đã đăng xuất");
    location.href = "index.html";
  };
}

  
    const grid = qs("#comboGrid");
    const formBox = qs("#subFormBox");
    const listBox = qs("#subListBox");
  
    // 1) load combos from API
    let combos = [];
    try{
      combos = await apiGet(`/products?isSubscription=1`);
    }catch(e){
      formBox.innerHTML = `<pre style="white-space:pre-wrap">${String(e)}</pre>`;
      return;
    }
    if(!combos.length){
      grid.innerHTML = `<div class="small">Chưa có combo (is_subscription=1) trong DB.</div>`;
      formBox.innerHTML = `<div class="small">Hãy seed thêm combo hoặc sửa is_subscription=1.</div>`;
      return;
    }
  
    let selectedComboId = combos[0].id;
  
    function comboCard(p){
      return `
        <div class="card product" style="box-shadow:none;cursor:pointer" data-pick="${p.id}">
          <div class="img" style="height:140px">
  <img
    loading="lazy"
    src="${p.image_url || productImageUrl(p)}"
    alt="${escHtml(p.name)}"
    onerror="this.onerror=null;this.src='${productFallbackUrl(p)}';"
    style="width:100%;height:100%;object-fit:cover"
  />
</div>

          <div class="info">
            <p class="name">${p.name}</p>
            <div class="priceRow">
              <span class="price">${money(p.price)}</span>
              <span class="tag brand">Combo tuần</span>
            </div>
            <div class="metaRow" style="margin-top:10px">
              <span class="tag">Hạn dùng: ${p.expiry_days} ngày</span>
              <span class="tag">Tồn kho: ${p.stock}</span>
            </div>
            <div class="small" style="margin-top:8px;color:var(--muted)">
              Farm: <b>${p.farm_name}</b> • ${p.farm_location}
            </div>
          </div>
        </div>
      `;
    }
  
    function renderGrid(){
      grid.innerHTML = combos.map(comboCard).join("");
      qsa("[data-pick]").forEach(el=>{
        el.onclick = ()=>{
          selectedComboId = el.getAttribute("data-pick");
          renderForm();
        };
      });
    }
  
    function renderForm(){
      const p = combos.find(x=>x.id===selectedComboId);
      if(!p){
        formBox.innerHTML = `<div class="small">Chọn combo để thiết lập.</div>`;
        return;
      }
  
      formBox.innerHTML = `
        <div>
          <div class="small" style="color:var(--muted)">Gói đang chọn</div>
          <div style="font-weight:900">${p.name}</div>
          <div class="small">Giá/tuần: <b>${money(p.price)}</b></div>
        </div>
  
        <div class="hr"></div>
  
        <div class="small" style="margin-bottom:8px;color:var(--muted)">
          Chọn ngày giao định kỳ (VD: Thứ 2 & Thứ 5).
        </div>
  
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          ${[1,2,3,4,5,6,0].map(d=>`
            <label class="checkrow" style="margin:0">
              <input type="checkbox" class="dow" value="${d}">
              <span>${DOW_LABEL_LOCAL[d]}</span>
            </label>
          `).join("")}
        </div>
  
        <div class="hr"></div>
  
        <div style="display:grid;grid-template-columns:1fr;gap:12px">
          <div>
            <div class="small">Ngày bắt đầu</div>
            <input id="subStart" type="date" value="${isoTodayLocal()}"
              style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line)" />
          </div>
  
          <div>
            <div class="small">Ghi chú (tuỳ chọn)</div>
            <input id="subNote" placeholder="VD: Giao giờ hành chính"
              style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line)" />
          </div>
        </div>
  
        <div class="hr"></div>
  
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
          <button class="btn primary" id="createSub" type="button">Tạo Subscription</button>
          <span class="small" id="subMsg"></span>
        </div>
  
        <div class="card" style="margin-top:12px;box-shadow:none">
          <div class="bd">
            <div style="font-weight:900;margin-bottom:6px">Lịch giao dự kiến (4 lần tới)</div>
            <div class="small" id="previewBox" style="color:var(--muted)"></div>
          </div>
        </div>
      `;
  
      const msg = qs("#subMsg");
      const startEl = qs("#subStart");
      const previewBox = qs("#previewBox");
  
      function updatePreview(){
        const startISO = startEl.value || isoTodayLocal();
        const dows = qsa(".dow").filter(x=>x.checked).map(x=>Number(x.value));
        const next4 = nextOccurrencesLocal(startISO, dows, 4);
  
        if(dows.length === 0){
          previewBox.innerHTML = `Chưa chọn ngày giao.`;
          return;
        }
        previewBox.innerHTML = next4.map(d=>`• ${DOW_LABEL_LOCAL[d.getDay()]} — <b>${fmtDateLocal(d)}</b>`).join("<br/>");
      }
  
      qsa(".dow").forEach(chk=>chk.onchange = updatePreview);
      startEl.onchange = updatePreview;
      updatePreview();
  
      qs("#createSub").onclick = async ()=>{
        msg.textContent = "";
        msg.style.color = "";
  
        const startISO = startEl.value || isoTodayLocal();
        const dows = qsa(".dow").filter(x=>x.checked).map(x=>Number(x.value));
        const note = qs("#subNote").value.trim();
  
        if(dows.length === 0){
          msg.textContent = "Chọn ít nhất 1 ngày giao/tuần.";
          msg.style.color = "#b45309";
          return;
        }
  
        const payload = {
          id: "sub_" + Math.random().toString(16).slice(2),
          comboId: p.id,
          startDate: startISO,
          dows,
          note
        };
  
        try{
          if(!getToken()){
            msg.textContent = "Bạn cần đăng nhập để tạo subscription.";
            msg.style.color = "#b45309";
            setTimeout(()=>location.href="login.html", 500);
            return;
          }
          await apiPostWithToken("/subscriptions", payload);
          
          msg.textContent = "✅ Tạo subscription thành công (lưu MySQL).";
          msg.style.color = "#166534";
          await renderSubList();
        }catch(e){
          msg.textContent = String(e);
          msg.style.color = "#991b1b";
        }
      };
    }
  
    async function renderSubList(){
      let subs = [];
      try{
        subs = await apiGet("/subscriptions");
      }catch(e){
        listBox.innerHTML = `<pre style="white-space:pre-wrap">${String(e)}</pre>`;
        return;
      }
  
      if(!subs.length){
        listBox.innerHTML = `<div class="small">Chưa có subscription nào.</div>`;
        return;
      }
  
      listBox.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:12px">
          ${subs.map(s=>{
            const dows = Array.isArray(s.dows) ? s.dows : (()=>{ try{return JSON.parse(s.dows);}catch{return [];} })();
            const next4 = (s.status==="active") ? nextOccurrencesLocal(String(s.start_date), dows, 4) : [];
            const nextHtml = (s.status==="active" && next4.length)
              ? next4.map(d=>`${DOW_LABEL_LOCAL[d.getDay()]} ${fmtDateLocal(d)}`).join(" • ")
              : (s.status==="paused" ? "Đang tạm dừng" : "Đã hủy");
  
            const tag = s.status==="active"
              ? `<span class="tag brand">ACTIVE</span>`
              : s.status==="paused"
                ? `<span class="tag warn">PAUSED</span>`
                : `<span class="tag danger">CANCELED</span>`;
  
            return `
              <div class="card" style="box-shadow:none">
                <div class="bd" style="display:flex;gap:12px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap">
                  <div style="min-width:260px">
                    <div style="font-weight:900">${s.combo_name} ${tag}</div>
                    <div class="small" style="margin-top:6px">
                      Bắt đầu: <b>${fmtDateLocal(s.start_date)}</b> • Ngày giao: <b>${dows.map(d=>DOW_LABEL_LOCAL[d]).join(", ")}</b>
                    </div>
                    <div class="small" style="margin-top:6px;color:var(--muted)">
                      Lịch tới: <b>${nextHtml}</b>
                    </div>
                    ${s.note ? `<div class="small" style="margin-top:6px">Ghi chú: ${s.note}</div>` : ``}
                  </div>
  
                  <div style="display:flex;gap:10px;flex-wrap:wrap">
                    ${s.status!=="canceled" ? `
                      <button class="btn" data-toggle="${s.id}" type="button">
                        ${s.status==="active" ? "Tạm dừng" : "Kích hoạt"}
                      </button>
                      <button class="btn" data-cancel="${s.id}" type="button">Hủy</button>
                    ` : ``}
                  </div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
  
      qsa("[data-toggle]").forEach(b=>{
        b.onclick = async ()=>{
          const id = b.getAttribute("data-toggle");
          const card = subs.find(x=>x.id===id);
          const newStatus = (card.status==="active") ? "paused" : "active";
          await apiPatch(`/subscriptions/${id}/status`, { status: newStatus });
          await renderSubList();
        };
      });
      qsa("[data-cancel]").forEach(b=>{
        b.onclick = async ()=>{
          const id = b.getAttribute("data-cancel");
          await apiPatch(`/subscriptions/${id}/status`, { status: "canceled" });
          await renderSubList();
        };
      });
    }
  
    renderGrid();
    renderForm();
    await renderSubList();
  }
  
  // ===== Farms page (API) =====
  async function renderFarmsPage(){
    const root = qs("#app");
    root.innerHTML = `
       ${renderHeader("farms")}
      <div class="container">
       <div class="breadcrumb">
  <a href="index.html" class="crumbLink">Trang chủ</a>
  <span class="crumbSep">›</span>
  <span>Trang trại</span>
</div>

        <h1>Thông tin trang trại</h1>
  
        <div class="farmsLayout">
          <div class="farmPane">
            <div class="paneHead">Danh sách trang trại</div>
            <div class="paneBody" id="farmList"></div>
          </div>
  
          <div class="farmPane">
            <div class="paneHead">Chi tiết</div>
            <div class="paneBody" id="farmDetail"></div>
          </div>
        </div>
      </div>
    `;
  
    const listEl = qs("#farmList");
    const detailEl = qs("#farmDetail");
  
    let farms = [];
    let allProducts = [];
    let selectedFarmId = null;
  
    // Load farms + preload products
    try{
      farms = await apiGet("/farms");
      try{
        allProducts = await apiGet("/products");
      }catch(e){
        allProducts = [];
      }
    }catch(e){
      listEl.innerHTML = `<pre style="white-space:pre-wrap">${String(e)}</pre>`;
      return;
    }
  
    if(!farms.length){
      listEl.innerHTML = `<div class="small">Chưa có trang trại trong DB.</div>`;
      detailEl.innerHTML = `<div class="small">—</div>`;
      return;
    }
  
    function renderFarmList(){
      listEl.innerHTML = farms.map(f => `
        <div class="farmItem ${String(selectedFarmId)===String(f.id) ? "active" : ""}" data-id="${f.id}">
          <div style="font-weight:900;font-size:18px">${f.name}</div>
          <div class="small" style="color:var(--muted);margin-top:6px">Khu vực: <b>${f.location}</b></div>
        </div>
      `).join("");
  
      qsa(".farmItem", listEl).forEach(card=>{
        card.onclick = ()=>{
          const id = card.getAttribute("data-id");
          selectedFarmId = id;
  
          qsa(".farmItem", listEl).forEach(x=>x.classList.remove("active"));
          card.classList.add("active");
  
          const f = farms.find(x=>String(x.id)===String(id));
          if(f) showFarm(f);
        };
      });
    }
  
    function showFarm(f){
      const cert = Array.isArray(f.certifications)
        ? f.certifications
        : (()=>{ try{return JSON.parse(f.certifications);}catch{return [];} })();
  
      const farmProducts = allProducts.filter(p => String(p.farm_id) === String(f.id));
      const productImg = (p) => {
        const seed = encodeURIComponent(p?.id || p?.name || "sp");
        return `https://picsum.photos/seed/${seed}/800/600`;
      };
  
      detailEl.innerHTML = `
        <div style="font-weight:900;font-size:18px">${f.name}</div>
        <div class="small" style="margin-top:6px;color:var(--muted)">Địa điểm: <b>${f.location}</b></div>
        
        <div class="hr"></div>
  
        <div style="font-weight:800;margin-bottom:8px">Chứng nhận</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${cert.length ? cert.map(c=>`<span class="tag brand">${c}</span>`).join("") : `<span class="small">Chưa có</span>`}
        </div>
  
        <div class="hr"></div>
  
        <div style="font-weight:800;margin-bottom:8px">Giới thiệu trang trại</div>
        <div class="small" style="line-height:1.6">${f.story || ""}</div>
  
        <div class="hr"></div>
  
        ${
          !farmProducts.length
            ? `<div class="small" style="color:var(--muted)">Chưa có sản phẩm của trang trại này.</div>`
            : `
              <div style="font-weight:800;margin-bottom:10px">Sản phẩm từ trang trại</div>
              <div class="grid" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">
                ${farmProducts.slice(0,6).map(p=>`
                  <div class="card product" style="margin:0">
                    <div class="img" style="height:140px">
                      <img loading="lazy" src="${p.image_url || productImg(p)}" alt="${p.name}"
                           style="width:100%;height:100%;object-fit:cover"/>
                    </div>
                    <div class="info">
                      <p class="name" style="min-height:auto">${p.name}</p>
                      <div class="priceRow">
                        <span class="price">${money(p.price)}</span>
                        <button class="btn primary" data-add="${p.id}">Thêm</button>
                      </div>
                      <div class="metaRow">
                        <span class="tag">${p.category}</span>
                        ${p.is_subscription ? `<span class="tag brand">Combo tuần</span>` : ``}
                      </div>
                    </div>
                  </div>
                `).join("")}
              </div>
              ${farmProducts.length>6 ? `<div class="small" style="margin-top:10px;color:var(--muted)">Hiển thị 6/${farmProducts.length} sản phẩm.</div>` : ``}
            `
        }
      `;
  
      // ✅ Gắn event nút "Thêm" ĐÚNG CHỖ (sau khi render xong)
      qsa("[data-add]", detailEl).forEach(btn=>{
        btn.onclick = ()=>{
          const id = btn.getAttribute("data-add");
          addToCart(id, 1);
          updateCartBadge();
          btn.textContent = "Đã thêm ✓";
          btn.disabled = true;
          setTimeout(()=>{ btn.textContent = "Thêm"; btn.disabled = false; }, 900);
        };
      });
    }
  
    // ===== Mặc định chọn farm đầu tiên =====
    selectedFarmId = farms[0].id;
    renderFarmList();
    showFarm(farms[0]);
  }
  
    
   
  
  
  // ===== Override renderCategoryPage: use API instead of seed =====
async function renderCategoryPage(){
    const root = qs("#app");
  
    root.innerHTML = `
      ${renderHeader("cat")}
      <div class="main">
        <div class="container">
          <div class="card"><div class="bd small">Đang tải sản phẩm từ server...</div></div>
        </div>
      </div>
      ${renderFooter()}
    `;
  
    const cat = getParam("cat") || "rau-huu-co";
    const sub = getParam("sub") || "";
    const q = getParam("q") || "";
    const view = getParam("view") || "grid";
    const sort = getParam("sort") || "default";
  
    const query = new URLSearchParams();
    if(sub) query.set("category", sub);
    if(q) query.set("q", q);
  
    let items = [];
    try{
      items = await apiGet(`/products?${query.toString()}`);
    }catch(e){
      root.innerHTML = `
        ${renderHeader("cat")}
        <div class="main">
          <div class="container">
            <div class="card">
              <div class="hd">Lỗi gọi API</div>
              <div class="bd"><pre style="white-space:pre-wrap">${String(e)}</pre></div>
            </div>
          </div>
        </div>
        ${renderFooter()}
      `;
      return;
    }
  
    if(sort==="az") items.sort((a,b)=>a.name.localeCompare(b.name,"vi"));
    if(sort==="za") items.sort((a,b)=>b.name.localeCompare(a.name,"vi"));
    if(sort==="priceAsc") items.sort((a,b)=>a.price-b.price);
    if(sort==="priceDesc") items.sort((a,b)=>b.price-a.price);
  
    const title = "Rau, củ, quả hữu cơ";
  
    const productCard = (p) => `
      <div class="card product">
<div class="img">
  <img
    loading="lazy"
src="${p.image_url || productImageUrl(p)}"
    alt="${escHtml(p.name)}"
    onerror="this.onerror=null;this.src='${productFallbackUrl(p)}';"
  />
  <div class="badge">${p.category}</div>
</div>
        <div class="info">
          <p class="name">${p.name}</p>
          <div class="priceRow">
            <span class="price">${money(p.price)}</span>
            <button class="btn primary" data-add="${p.id}">Thêm</button>
          </div>
          <div class="metaRow">
            <span class="tag">${p.brand}</span>
            <span class="tag">Hạn dùng: ${p.expiry_days} ngày</span>
            <span class="tag">Tồn kho: ${p.stock}</span>
            ${p.is_subscription ? `<span class="tag brand">Combo tuần</span>` : ``}
          </div>
          <div class="small" style="margin-top:8px;color:var(--muted)">
            Farm: <b>${p.farm_name}</b> • ${p.farm_location}
          </div>
        </div>
      </div>
    `;
  
    root.innerHTML = `
      ${renderHeader("cat")}
      <div class="main">
        <div class="container">
          <div class="breadcrumb">
            <a href="index.html">Trang chủ</a> <span>›</span> <span>${title}</span>
          </div>
          <div class="h1">${title}</div>
  
          <div class="layout">
            <div class="card filters">
              <div class="hd">Bộ lọc</div>
              <div class="bd">
                <div class="group">
  <div class="title">Nhóm sản phẩm</div>

  <a class="${sub==="" ? "active" : ""}" href="category.html?cat=${cat}">Tất cả</a>

  <a class="${sub==="rau-huu-co" ? "active" : ""}" href="category.html?cat=${cat}&sub=rau-huu-co">Rau hữu cơ</a>
  <a class="${sub==="rau-an-la" ? "active" : ""}" href="category.html?cat=${cat}&sub=rau-an-la">Rau ăn lá</a>
  <a class="${sub==="rau-an-cu" ? "active" : ""}" href="category.html?cat=${cat}&sub=rau-an-cu">Rau ăn củ</a>

  <a class="${sub==="cu-qua" ? "active" : ""}" href="category.html?cat=${cat}&sub=cu-qua">Củ, quả</a>
  <a class="${sub==="trai-cay" ? "active" : ""}" href="category.html?cat=${cat}&sub=trai-cay">Trái cây</a>

  <a class="${sub==="combo" ? "active" : ""}" href="category.html?cat=${cat}&sub=combo">COMBO tuần</a>
</div>

              </div>
            </div>
  
            <div class="card">
              <div class="bd">
                <div class="toolbar">
                  <div class="left">
                    <label>Sắp xếp:</label>
                    <select id="sortSel">
                      <option value="default">Mặc định</option>
                      <option value="az">A → Z</option>
                      <option value="za">Z → A</option>
                      <option value="priceAsc">Giá tăng dần</option>
                      <option value="priceDesc">Giá giảm dần</option>
                    </select>
                  </div>
                  <div class="toggle">
                    <button id="gridBtn" class="${view==="grid"?"active":""}" type="button">Lưới</button>
                    <button id="listBtn" class="${view==="list"?"active":""}" type="button">Danh sách</button>
                  </div>
                </div>
  
                <div style="margin-top:14px" class="${view==="list"?"list":""}">
                  <div class="${view==="grid"?"grid":""}">
                    ${items.map(productCard).join("") || `<div class="small">Không có sản phẩm.</div>`}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      ${renderFooter()}
    `;
  
    const sortSel = qs("#sortSel");
    sortSel.value = sort;
    sortSel.onchange = ()=> navWith({ sort: sortSel.value });
  
    qs("#gridBtn").onclick = ()=> navWith({ view:"grid" });
    qs("#listBtn").onclick = ()=> navWith({ view:"list" });
  
    qsa("[data-add]").forEach(btn=>{
      btn.onclick = ()=>{
        addToCart(btn.getAttribute("data-add"), 1);
        btn.textContent = "Đã thêm ✓";
        setTimeout(()=>btn.textContent="Thêm", 700);
      };
    });
  
    wireGlobalSearch();
    updateCartBadge();
    const lo = document.getElementById("logoutBtn");
if(lo){
  lo.onclick = ()=>{
    clearToken();
    alert("Đã đăng xuất");
    location.href = "index.html";
  };
}

  
    function navWith(patch){
      const url = new URL(location.href);
      Object.entries(patch).forEach(([k,v])=>{
        if(!v) url.searchParams.delete(k);
        else url.searchParams.set(k, v);
      });
      location.href = url.toString();
    }
  }
  
  function renderRegisterPage(){
    const root = qs("#app");
    root.innerHTML = `
      ${renderHeader("auth")}
      <div class="main"><div class="container" style="max-width:520px">
        <div class="h1">Đăng ký</div>
        <div class="card">
          <div class="bd">
            <div class="small">Tạo tài khoản để đặt combo tuần và lên lịch giao định kỳ.</div>
            <div class="hr"></div>
  
            <div class="small">Email</div>
            <input id="re_email" placeholder="you@email.com"
              style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line);margin:6px 0 12px" />
  
            <div class="small">Số điện thoại</div>
            <input id="re_phone" placeholder="VD: 09xxxxxxxx"
              style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line);margin:6px 0 12px" />
  
            <div class="small">Mật khẩu</div>
            <input id="re_pw" type="password" placeholder="Tối thiểu 6 ký tự"
              style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line);margin:6px 0 12px" />
  
            <div class="small">Nhập lại mật khẩu</div>
            <input id="re_pw2" type="password" placeholder="Nhập lại mật khẩu"
              style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line);margin:6px 0 12px" />
  
            <button class="btn primary" id="re_btn" style="width:100%">Đăng ký</button>
            <div class="small" id="re_msg" style="margin-top:10px"></div>
  
            <div class="hr"></div>
            <div class="small">Đã có tài khoản? <a href="login.html" style="color:var(--brand);font-weight:700">Đăng nhập</a></div>
          </div>
        </div>
      </div></div>
      ${renderFooter()}
    `;
  
    qs("#re_btn").onclick = async ()=>{
      const email = qs("#re_email").value.trim();
      const phone = qs("#re_phone").value.trim();
      const password = qs("#re_pw").value;
      const password2 = qs("#re_pw2").value;
      const msg = qs("#re_msg");
      msg.textContent = "";
  
      try{
        await apiPostAuth("/auth/register", { email, phone, password, password2 });
        msg.style.color = "#166534";
        msg.textContent = "✅ Đăng ký thành công. Sang trang đăng nhập nhé.";
        setTimeout(()=> location.href="login.html", 700);
      }catch(e){
        msg.style.color = "#991b1b";
        msg.textContent = String(e);
      }
    };
  }
  
  function renderLoginPage(){
    const root = qs("#app");
    root.innerHTML = `
      ${renderHeader("auth")}
      <div class="main"><div class="container" style="max-width:520px">
        <div class="h1">Đăng nhập</div>
        <div class="card">
          <div class="bd">
            <div class="small">Đăng nhập để tạo subscription (combo tuần).</div>
            <div class="hr"></div>
  
            <div class="small">Email</div>
            <input id="lo_email" placeholder="you@email.com"
              style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line);margin:6px 0 12px" />
  
            <div class="small">Mật khẩu</div>
            <input id="lo_pw" type="password" placeholder="Mật khẩu"
              style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line);margin:6px 0 12px" />
  
           
              
  
            <button class="btn primary" id="lo_btn" style="width:100%">Đăng nhập</button>
            <div class="small" id="lo_msg" style="margin-top:10px"></div>
  
            <div class="hr"></div>
            <div class="small">Chưa có tài khoản? <a href="register.html" style="color:var(--brand);font-weight:700">Đăng ký</a></div>
          </div>
        </div>
      </div></div>
      ${renderFooter()}
    `;
  
    qs("#lo_btn").onclick = async ()=>{
      const email = qs("#lo_email").value.trim();
      const password = qs("#lo_pw").value;
    
      const msg = qs("#lo_msg");
      msg.textContent = "";
  
      try{
        const data = await apiPostAuth("/auth/login", { email, password });

        setToken(data.token);
        msg.style.color = "#166534";
        msg.textContent = "✅ Đăng nhập thành công.";
        setTimeout(()=> location.href="subscription.html", 500);
      }catch(e){
        msg.style.color = "#991b1b";
        msg.textContent = String(e);
      }
    };
  }
  
  // =======================
// CART OVERRIDE (API + localStorage) - FIX giỏ hàng không hiện danh sách
// =======================

function detectCartKey(){
  const keys = Object.keys(localStorage);
  const k = keys.find(x => x.toLowerCase().includes("cart"));
  return k || "gb_cart";
}

function readCartRaw(){
  const key = detectCartKey();
  const raw = localStorage.getItem(key);
  if(!raw) return { key, items: [] };
  try{
    const val = JSON.parse(raw);
    return { key, items: val };
  }catch{
    return { key, items: [] };
  }
}

function normalizeCartItems(val){
  // Hỗ trợ mọi format: array / {items:[]}
  const arr = Array.isArray(val) ? val : (val?.items || []);
  const out = [];

  for(const it of arr){
    const id = it?.id ?? it?.productId ?? it?.pid ?? it?.sku;
    const qty = Number(it?.qty ?? it?.quantity ?? it?.q ?? 0);
    if(!id || !Number.isFinite(qty) || qty <= 0) continue;
    out.push({ id: String(id), qty });
  }
  return out;
}

function writeCartItems(items){
  const { key } = readCartRaw();
  localStorage.setItem(key, JSON.stringify(items));
}

function cartCount(){
  const { items } = readCartRaw();
  const arr = normalizeCartItems(items);
  return arr.reduce((s,it)=>s + (Number(it.qty)||0), 0);
}

function setCartBadgeCount(){
  const n = cartCount();
  qsa("[data-cart-count]").forEach(el=> el.textContent = String(n));
}

function addToCart(productId, qty=1){
  const { items } = readCartRaw();
  const arr = normalizeCartItems(items);
  const id = String(productId);
  const found = arr.find(x=>x.id===id);
  if(found) found.qty += Number(qty)||1;
  else arr.push({ id, qty: Number(qty)||1 });
  writeCartItems(arr);
  setCartBadgeCount();
}

function clearCart(){
  writeCartItems([]);
  setCartBadgeCount();
}

function removeFromCart(productId){
  const { items } = readCartRaw();
  const arr = normalizeCartItems(items).filter(x=>x.id!==String(productId));
  writeCartItems(arr);
  setCartBadgeCount();
}

function updateQty(productId, qty){
  const { items } = readCartRaw();
  const arr = normalizeCartItems(items);
  const id = String(productId);
  const q = Number(qty)||0;
  const found = arr.find(x=>x.id===id);
  if(!found) return;
  if(q<=0) {
    removeFromCart(id);
    return;
  }
  found.qty = q;
  writeCartItems(arr);
  setCartBadgeCount();
}

// Override updateCartBadge nếu hệ thống đang gọi
function updateCartBadge(){
  setCartBadgeCount();
}

// Override renderCartPage (lấy products từ API)
async function renderCartPage(){
  const root = qs("#app");

  root.innerHTML = `
    ${renderHeader("")}
    <div class="main">
      <div class="container">
        <div class="breadcrumb"><a href="index.html">Trang chủ</a> <span>›</span> <span>Giỏ hàng</span></div>
        <div class="h1">Giỏ hàng</div>

        <div class="layout" style="grid-template-columns: 1fr 360px">
          <div class="card">
            <div class="hd">Danh sách sản phẩm</div>
            <div class="bd">
              <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">
                <button class="btn" id="btnClearCart" type="button">Xóa hết giỏ</button>
                <a class="btn primary" href="category.html?cat=rau-huu-co">Mua thêm</a>
              </div>
              <div id="cartList"></div>
            </div>
          </div>

          <div class="card">
            <div class="hd">Tóm tắt</div>
            <div class="bd">
              <div style="display:flex;justify-content:space-between;margin-bottom:8px">
                <span>Tạm tính</span><b id="sumSub">0đ</b>
              </div>
              <div style="display:flex;justify-content:space-between;margin-bottom:8px">
                <span>Phí giao</span><b id="sumShip">0đ</b>
              </div>

              <div class="hr"></div>
              <div style="display:flex;justify-content:space-between;font-size:18px">
                <span>Tổng</span><b id="sumTotal">0đ</b>
              </div>

              <div class="hr"></div>

              <div style="font-weight:900;margin-bottom:8px">Thông tin giao hàng</div>

              <div class="small">Họ và tên</div>
              <input id="ckName" placeholder="VD: Nguyễn Văn A"
                style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line);margin:6px 0 12px" />

              <div class="small">Số điện thoại</div>
              <input id="ckPhone" placeholder="VD: 09xxxxxxxx"
                style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line);margin:6px 0 12px" />

              <div class="small">Địa chỉ</div>
              <input id="ckAddr" placeholder="Số nhà, đường, phường/xã, quận/huyện..."
                style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line);margin:6px 0 12px" />

              <div class="hr"></div>

              <div style="font-weight:900;margin-bottom:8px">Phương thức thanh toán</div>
              <label style="display:flex;gap:10px;align-items:center;margin:0 0 8px">
                <input type="radio" name="payMethod" value="cod">
                <span>Thanh toán khi nhận hàng (COD)</span>
              </label>
              <label style="display:flex;gap:10px;align-items:center;margin:0 0 8px">
                <input type="radio" name="payMethod" value="bank">
                <span>Chuyển khoản ngân hàng</span>
              </label>
              <label style="display:flex;gap:10px;align-items:center;margin:0 0 8px">
                <input type="radio" name="payMethod" value="wallet">
                <span>Ví điện tử</span>
              </label>

              <div class="hr"></div>

              <button class="btn primary" id="btnCheckout" style="width:100%" type="button">Đặt hàng</button>
              <div id="checkoutMsg" style="margin-top:12px"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
    ${renderFooter()}
  `;

  wireGlobalSearch();
  updateCartBadge();
  if(typeof wireLogout === "function") wireLogout();

  const listEl = qs("#cartList");
  const msgBox = qs("#checkoutMsg");
  const btnClear = qs("#btnClearCart");
  const btnCheckout = qs("#btnCheckout");

  // ===== Helpers: message UI =====
  function showError(text){
    msgBox.innerHTML = `
      <div style="
        padding:12px 14px;
        border-radius:14px;
        border:1px solid #fecaca;
        background:#fff1f2;
        color:#991b1b;
        font-weight:800;
        line-height:1.4;
      ">❌ ${text}</div>
    `;
  }

  function showSuccess(html){
    msgBox.innerHTML = `
      <div style="
        padding:14px 16px;
        border-radius:16px;
        border:1px solid #bbf7d0;
        background:#f0fdf4;
        color:#166534;
        font-weight:900;
        font-size:16px;
        line-height:1.5;
      ">✅ ${html}</div>
      <button class="btn" id="btnOkAfterOrder" type="button" style="width:100%;margin-top:10px">OK</button>
    `;
    const okBtn = document.getElementById("btnOkAfterOrder");
    if(okBtn){
      okBtn.onclick = ()=> renderCartPage();
    }
  }

  // ===== 1) Đọc & chuẩn hoá cart =====
  const raw = readCartRaw().items;
  const cartItems = normalizeCartItems(raw);
  writeCartItems(cartItems);
  updateCartBadge();

  // ===== 2) Load products (API) =====
  let products = [];
  try{
    products = await apiGet("/products");
  }catch(e){
    listEl.innerHTML = `<pre style="white-space:pre-wrap">${String(e)}</pre>`;
    // disable đặt hàng nếu không load được sản phẩm
    btnCheckout.disabled = true;
    btnCheckout.style.opacity = "0.6";
    btnCheckout.style.cursor = "not-allowed";
    return;
  }

  const byId = new Map(products.map(p=>[String(p.id), p]));

  // ===== 3) Render list + summary =====
  function getItemsNow(){
    return normalizeCartItems(readCartRaw().items);
  }

  function renderSummary(){
    let sub = 0;
    const itemsNow = getItemsNow();

    for(const it of itemsNow){
      const p = byId.get(String(it.id));
      if(!p) continue;
      sub += Number(p.price) * Number(it.qty);
    }

    // phí ship demo: miễn phí >= 300k, còn lại 25k
    const ship = (sub >= 300000 || sub === 0) ? 0 : 25000;
    const total = sub + ship;

    qs("#sumSub").textContent = money(sub);
    qs("#sumShip").textContent = money(ship);
    qs("#sumTotal").textContent = money(total);

    updateCartBadge();
  }

  function renderList(){
    const itemsNow = getItemsNow();

    if(itemsNow.length === 0){
      listEl.innerHTML = `<div class="small">Giỏ hàng đang trống.</div>`;
      renderSummary();

      // khóa đặt hàng khi giỏ trống
      btnCheckout.disabled = true;
      btnCheckout.style.opacity = "0.6";
      btnCheckout.style.cursor = "not-allowed";
      return;
    }

    btnCheckout.disabled = false;
    btnCheckout.style.opacity = "1";
    btnCheckout.style.cursor = "pointer";

    const rows = itemsNow.map(ci=>{
      const p = byId.get(String(ci.id));
      return { ci, p };
    });

    const missing = rows.filter(r=>!r.p).map(r=>r.ci.id);
    let html = "";

    if(missing.length){
      html += `
        <div class="card" style="box-shadow:none;margin-bottom:12px">
          <div class="bd">
            <div style="font-weight:900">Một số sản phẩm không còn tồn tại</div>
            <div class="small" style="color:var(--muted)">
              ID lỗi: ${missing.join(", ")} — bấm "Xóa hết giỏ" để làm sạch.
            </div>
          </div>
        </div>
      `;
    }

    html += rows.filter(r=>r.p).map(({ci,p})=>`
      <div class="card" style="box-shadow:none;margin-bottom:10px">
        <div class="bd" style="display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap">
          <div style="display:flex;gap:12px;align-items:center;min-width:260px">
            <div class="img" style="width:76px;height:56px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:#f3f4f6">
              <span style="color:#9ca3af;font-weight:800">${p.image_text || "SP"}</span>
            </div>
            <div>
              <div style="font-weight:900">${p.name}</div>
              <div class="small" style="color:var(--muted)">${money(p.price)} / đơn vị</div>
            </div>
          </div>

          <div style="display:flex;gap:10px;align-items:center">
            <input type="number" min="1" value="${ci.qty}" data-qty="${ci.id}"
              style="width:90px;padding:10px 12px;border-radius:12px;border:1px solid var(--line)" />
            <button class="btn" data-del="${ci.id}" type="button">Xóa</button>
          </div>

          <div style="min-width:120px;text-align:right;font-weight:900" data-line-total="${ci.id}">
            ${money(p.price * ci.qty)}
          </div>
        </div>
      </div>
    `).join("");

    listEl.innerHTML = html;

    // bind xóa
    qsa("[data-del]").forEach(btn=>{
      btn.onclick = ()=>{
        const id = btn.getAttribute("data-del");
        removeFromCart(id);
        renderList();
        renderSummary();
      };
    });

    // bind số lượng (mượt)
    qsa("[data-qty]").forEach(inp=>{
      inp.oninput = ()=>{
        const id = inp.getAttribute("data-qty");
        updateQty(id, inp.value);

        // update line total tại chỗ
        const p = byId.get(String(id));
        if(p){
          const qty = Math.max(1, Number(inp.value)||1);
          const lineEl = document.querySelector(`[data-line-total="${CSS.escape(String(id))}"]`);
          if(lineEl) lineEl.textContent = money(Number(p.price) * qty);
        }

        renderSummary();
      };
    });

    renderSummary();
  }

  // ===== 4) Buttons =====
  btnClear.onclick = ()=>{
    writeCartItems([]);
    updateCartBadge();
    renderList();
    showError("Đã xóa toàn bộ sản phẩm trong giỏ.");
  };

  // checkout handler DUY NHẤT
  btnCheckout.onclick = ()=>{
    const itemsNow = getItemsNow();
    if(itemsNow.length === 0){
      showError("Giỏ hàng đang trống, không thể đặt hàng.");
      return;
    }

    const name = (qs("#ckName")?.value || "").trim();
    const phone = (qs("#ckPhone")?.value || "").trim();
    const addr = (qs("#ckAddr")?.value || "").trim();
    const pay = (document.querySelector('input[name="payMethod"]:checked')?.value || "");

    if(!name){ showError("Vui lòng nhập Họ và tên."); qs("#ckName").focus(); return; }
    if(!/^0\d{8,10}$/.test(phone)){ showError("Số điện thoại không hợp lệ (VD: 09xxxxxxxx)."); qs("#ckPhone").focus(); return; }
    if(addr.length < 8){ showError("Vui lòng nhập địa chỉ chi tiết hơn."); qs("#ckAddr").focus(); return; }
    if(!pay){ showError("Vui lòng chọn phương thức thanh toán."); return; }

    const totalText = qs("#sumTotal").textContent;
    const payText = pay === "cod" ? "COD" : (pay === "bank" ? "CHUYỂN KHOẢN" : "VÍ ĐIỆN TỬ");

    // ✅ Xoá giỏ thật sự
    writeCartItems([]);
    updateCartBadge();

    // ✅ Thông báo to rõ + giữ lại
    showSuccess(`
      <div style="font-size:18px">Đặt hàng thành công!</div>
      <div style="margin-top:6px;font-weight:800">
        Tổng thanh toán: <span style="font-size:18px">${totalText}</span>
      </div>
      <div style="margin-top:6px;color:#14532d">
        Người nhận: <b>${name}</b> • SĐT: <b>${phone}</b><br/>
        Địa chỉ: <b>${addr}</b><br/>
        Thanh toán: <b>${payText}</b>
      </div>
    `);

    // ✅ Dọn DOM list ngay lập tức (tránh còn hiển thị cũ)
    listEl.innerHTML = `<div class="small">Giỏ hàng đã được làm trống sau khi đặt hàng.</div>`;
    qs("#sumSub").textContent = money(0);
    qs("#sumShip").textContent = money(0);
    qs("#sumTotal").textContent = money(0);

    btnCheckout.disabled = true;
    btnCheckout.style.opacity = "0.6";
    btnCheckout.style.cursor = "not-allowed";

    msgBox.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // init
  renderList();
}



  // ===== Boot =====
  window.GB = {
    renderHomePage,
    renderCategoryPage,
    renderCartPage,
    renderSubscriptionPage,
    renderFarmsPage,
    renderRegisterPage,
renderLoginPage

  };
  
  
  
  
  