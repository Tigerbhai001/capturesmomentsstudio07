(() => {
  "use strict";
  const cfg = window.CMS_CONFIG || {};
  const configured = cfg.supabaseUrl && cfg.supabaseAnonKey &&
    !cfg.supabaseUrl.includes("YOUR_") && !cfg.supabaseAnonKey.includes("YOUR_");
  const sb = configured && window.supabase ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
  const $ = (s, root=document) => root.querySelector(s);
  const esc = (v="") => String(v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const money = v => "₹" + Number(v || 0).toLocaleString("en-IN");
  const toast = msg => { const el=$("#toast"); if(!el)return; el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2800); };
  const servicesFallback = [
    ["wedding","💍","Wedding","Wedding day coverage and candid moments."],
    ["pre-wedding","♡","Pre-Wedding","Couple stories and cinematic reels."],
    ["photography","◉","Photography","Portraits, products and moments."],
    ["videography","▣","Videography","Short-form and event videos."],
    ["cinematography","✧","Cinematography","Cinematic visual storytelling."],
    ["film-making","▤","Film Making","Creative films and highlights."],
    ["vehicle-booking-shoot","🚘","Vehicle Booking Shoot","Vehicle booking and handover content."],
    ["vehicle-delivery-shoot","🚘","Vehicle Delivery Shoot","Delivery day memories."],
    ["birthday-celebration","✳","Birthday Celebration","Birthday and milestone celebrations."],
    ["events-more","✦","Events & More","Parties, launches and special events."]
  ];
  const categoryNames = ["Wedding & Pre-Wedding","Photography","Videography","Cinematography","Vehicle Booking Shoot","Vehicle Delivery Shoot","Birthday Celebration","Events & More"];
  let services = [], packages = [], categories = [], portfolio = [], activeFilter = "All";
  const categoryForService = name => /wedding/i.test(name) ? "Wedding & Pre-Wedding" : /photo/i.test(name) ? "Photography" : /video/i.test(name) ? "Videography" : /cinema/i.test(name) ? "Cinematography" : /vehicle.*booking|booking.*vehicle/i.test(name) ? "Vehicle Booking Shoot" : /vehicle.*delivery|delivery.*vehicle/i.test(name) ? "Vehicle Delivery Shoot" : /birthday/i.test(name) ? "Birthday Celebration" : "Events & More";
  const serviceById = id => services.find(s=>s.id===id);
  async function loadPublic() {
    if (!sb) { services=servicesFallback.map(([slug,icon,name,description],i)=>({id:slug,slug,icon,name,description,active:true,sort_order:i})); renderAll(); return; }
    const [s,p,c,m] = await Promise.all([
      sb.from("services").select("*").eq("is_active",true).order("sort_order"),
      sb.from("packages").select("*").eq("is_active",true).order("sort_order"),
      sb.from("portfolio_categories").select("*").eq("is_active",true).order("sort_order"),
      sb.from("portfolio_items").select("*").eq("is_published",true).order("sort_order")
    ]);
    if(s.error||p.error||c.error||m.error){ console.error(s.error||p.error||c.error||m.error); toast("Some studio content could not be loaded."); }
    services=s.data||[]; packages=p.data||[]; categories=c.data||[]; portfolio=m.data||[]; renderAll();
    const settings = await sb.from("site_settings").select("key,value");
    if(!settings.error) {
      const map=Object.fromEntries((settings.data||[]).map(x=>[x.key,x.value]));
      if(map.profile_image_url) $("#heroPortrait").src=map.profile_image_url;
      if(map.profile_image_url) $(".about-image img").src=map.profile_image_url;
      const phone=map.phone||"+919625035957", wa=map.whatsapp||"919625035957", insta=map.instagram_url||"https://www.instagram.com/CAPTUREMOMENTSSTUDIO07/", email=map.email||"kailashchaudhary752@gmail.com";
      const contact={phone:{href:"tel:"+String(phone).replace(/[^+0-9]/g,""),label:phone},whatsapp:{href:"https://wa.me/"+String(wa).replace(/\D/g,""),label:"Start a conversation"},instagram_url:{href:insta,label:"@CAPTUREMOMENTSSTUDIO07"},email:{href:"mailto:"+email,label:email}};
      document.querySelectorAll("[data-contact]").forEach(a=>{const d=contact[a.dataset.contact];if(d){a.href=d.href;const b=a.querySelector("b");if(b&&a.dataset.contact!=="whatsapp")b.textContent=d.label;}});
    }
  }
  function renderAll(){ renderServices();renderFeaturedPackages();renderFilters();renderPortfolio(); }
  function renderServices(){
    const grid=$("#serviceGrid"); if(!grid)return;
    if(!services.length){grid.innerHTML='<div class="empty-state">No services are published yet.</div>';return;}
    grid.innerHTML=services.map(s=>`<button class="service-card" data-service="${esc(s.id)}"><span class="service-icon">${esc(s.icon||"✦")}</span><span><h3>${esc(s.name)}</h3><p>${esc(s.short_description||s.description||"Explore service coverage and packages.")}</p></span><span class="service-arrow">DISCOVER ↗</span></button>`).join("");
    grid.querySelectorAll("[data-service]").forEach(b=>b.addEventListener("click",()=>openService(b.dataset.service)));
  }
  function packageCard(p, serviceName, featured=false){
    const features=Array.isArray(p.features)?p.features:[];
    return `<article class="package-card ${featured?"featured":""}"><span class="tag">${featured?"STUDIO PICK":"PACKAGE"}</span><h3>${esc(p.name)}</h3><p class="package-price">${money(p.price)}</p>${p.duration?`<p class="tag">${esc(p.duration)}</p>`:""}<ul>${features.slice(0,6).map(f=>`<li>${esc(f)}</li>`).join("")}${p.deliverables?.length?`<li>${esc(p.deliverables.join(" · "))}</li>`:""}</ul><button class="button button-primary choose-package" data-package="${esc(p.id)}">Choose Package ↗</button></article>`;
  }
  function renderFeaturedPackages(){
    const el=$("#featuredPackages");if(!el)return;
    const list=packages.slice(0,3);
    el.innerHTML=list.length?list.map((p,i)=>packageCard(p,serviceById(p.service_id)?.name,i===1)).join(""):'<div class="empty-state">Packages will appear here once published by the studio.</div>';
    el.querySelectorAll(".choose-package").forEach(b=>b.addEventListener("click",()=>choosePackage(b.dataset.package)));
  }
  function renderFilters(){
    const el=$("#portfolioFilters");if(!el)return;
    const names=["All",...(categories.length?categories.map(c=>c.name):categoryNames)];
    el.innerHTML=names.map(n=>`<button class="filter-chip ${n===activeFilter?"active":""}" data-filter="${esc(n)}">${esc(n)}</button>`).join("");
    el.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{activeFilter=b.dataset.filter;renderFilters();renderPortfolio();}));
  }
  function videoMarkup(url,poster=""){
    const u=String(url||"");
    const yt=u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    const vm=u.match(/vimeo\.com\/(?:video\/)?([0-9]+)/);
    if(yt)return `<iframe src="https://www.youtube-nocookie.com/embed/${esc(yt[1])}" title="Studio portfolio video" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
    if(vm)return `<iframe src="https://player.vimeo.com/video/${esc(vm[1])}" title="Studio portfolio video" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    return `<video controls preload="none" playsinline ${poster?`poster="${esc(poster)}"`:""} src="${esc(u)}"></video>`;
  }
  function renderPortfolio(){
    const el=$("#portfolioGrid");if(!el)return;
    const items=portfolio.filter(p=>activeFilter==="All" || (categories.find(c=>c.id===p.category_id)?.name||p.category_name)===activeFilter);
    if(!items.length){el.innerHTML='<div class="empty-state">No published work in this category yet.</div>';return;}
    el.innerHTML=items.map(p=>`<figure class="portfolio-item">${p.media_type==="video"?videoMarkup(p.media_url,p.poster_url):`<img loading="lazy" src="${esc(p.media_url)}" alt="${esc(p.caption||"Studio portfolio image")}" onerror="this.style.display='none'">`}<figcaption><span class="media-type">${p.media_type==="video"?"MOTION":"PHOTOGRAPHY"}</span><br>${esc(p.caption||"")}</figcaption></figure>`).join("");
  }
  function choosePackage(id){
    const p=packages.find(x=>x.id===id);if(!p)return;
    const s=serviceById(p.service_id);if(!s)return;
    $("#bookingServiceId").value=s.id;$("#bookingPackageId").value=p.id;
    $("#selectedPackageSummary").textContent=`${s.name} · ${p.name} · ${money(p.price)}`;
    const form=$("#bookingForm");form.reset();$("#bookingServiceId").value=s.id;$("#bookingPackageId").value=p.id;
    $("#selectedPackageSummary").textContent=`${s.name} · ${p.name} · ${money(p.price)}`;
    $("#bookingError").textContent="";$("#bookingDialog").showModal();
  }
  async function openService(id){
    const s=serviceById(id);if(!s)return;
    const ps=packages.filter(p=>p.service_id===s.id);
    const catName=categoryForService(s.name);
    const gallery=portfolio.filter(p=>categories.find(c=>c.id===p.category_id)?.name===catName);
    $("#serviceDetailContent").innerHTML=`<div class="service-detail"><p class="eyebrow">EXPLORE OUR COVERAGE</p><h1>${esc(s.name)} <em>Stories.</em></h1><p class="detail-intro">${esc(s.description||s.short_description||"Thoughtfully captured moments, tailored to your event.")}</p><div class="detail-meta"><span>✦ DELHI NCR</span><span>✦ MOBILE CONTENT CREATION</span><span>✦ S25 + GIMBAL</span></div><h2>Choose your package</h2><div class="detail-packages">${ps.length?ps.map(p=>packageCard(p,s.name)).join(""):'<div class="empty-state">No packages are currently published for this service. Contact the studio for a custom quote.</div>'}</div><h2 style="margin-top:36px">Recent work</h2><div class="detail-gallery">${gallery.slice(0,6).map(p=>p.media_type==="video"?videoMarkup(p.media_url,p.poster_url):`<img loading="lazy" src="${esc(p.media_url)}" alt="${esc(p.caption||s.name)}">`).join("")||'<p class="empty-state">Portfolio for this service will be added soon.</p>'}</div><p style="margin-top:28px"><a class="button button-outline" href="https://wa.me/919625035957" target="_blank" rel="noopener">Ask about availability ↗</a></p></div>`;
    $("#serviceDetailContent").querySelectorAll(".choose-package").forEach(b=>b.addEventListener("click",()=>{ $("#serviceDialog").close();choosePackage(b.dataset.package); }));
    $("#serviceDialog").showModal();
  }
  $("#bookingForm")?.addEventListener("submit",e=>{
    e.preventDefault();const f=new FormData(e.currentTarget);const p=packages.find(x=>x.id===$("#bookingPackageId").value);const s=serviceById($("#bookingServiceId").value);
    if(!p||!s){$("#bookingError").textContent="Selected package could not be found. Please choose again.";return;}
    const lines=["Hello Captures Moments Studio 07,","", "I would like to enquire about an event booking.","",`Name: ${f.get("fullName")}`,`Phone: ${f.get("phone")}`,`Email: ${f.get("email")||"Not provided"}`,`Service: ${s.name}`,`Package: ${p.name}`,`Package Price: ${money(p.price)}`,`Event Date: ${f.get("eventDate")}`,`Event Location: ${f.get("eventLocation")}`,`Preferred Creator Type: ${f.get("creatorType")}`,`Additional Requirements: ${f.get("requirements")||"None"}`,"","Please let me know availability and next steps."];
    const url="https://wa.me/919625035957?text="+encodeURIComponent(lines.join("\n"));
    window.open(url,"_blank","noopener");$("#bookingDialog").close();toast("WhatsApp opened. Review and send your enquiry there.");
  });
  $(".dialog-close")?.addEventListener("click",()=>$("#bookingDialog").close());
  $(".service-close")?.addEventListener("click",()=>$("#serviceDialog").close());
  const menu=$(".menu-toggle");menu?.addEventListener("click",()=>{const nav=$(".main-nav");const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});
  $(".main-nav")?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{$(".main-nav").classList.remove("open");menu?.setAttribute("aria-expanded","false");}));
  $("#year").textContent=new Date().getFullYear();
  loadPublic();
})();
