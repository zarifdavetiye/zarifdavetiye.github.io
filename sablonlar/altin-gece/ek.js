/* Ek özellikler: katılım bildirimi (LCV), geri sayım, program, kişiye özel selam.
   Bilgiler adres satırından (?program=&kiyafet=&lcvtel=&misafir=) ya da vitrinin zarf:set mesajından gelir.
   Gerçek davetiyede AYAR doldurulur: lcvUrl yazılırsa cevap çiftin tablosuna düşer (_kaynak/panel);
   lcvTel yazılırsa cevap WhatsApp mesajı olarak hazırlanır, tabloya ulaşılamadığında da bu yol kullanılır. */
{
const AYAR = {
  program: "19.00 Karşılama\n19.45 Tören\n20.15 Yemek\n21.30 İlk dans ve eğlence",
  kiyafet: "Şık ve rahat giyinin; tören çim alanda yapılacak.",
  lcvTel: "",
  lcvUrl: ""
};
const E = { ...AYAR };
const $ = s => document.querySelector(s);
const QS = new URLSearchParams(location.search);
const al = (o, k, n) => typeof o[k] === "string" ? o[k].trim().slice(0, n) : "";
function uygula(o){
  E.program = al(o, "program", 600) || AYAR.program;
  E.kiyafet = al(o, "kiyafet", 200) || AYAR.kiyafet;
  E.lcvTel = al(o, "lcvtel", 20).replace(/\D/g, "").replace(/^0(?=5)/, "90").replace(/^(?=5\d{9}$)/, "90") || AYAR.lcvTel;
}
uygula(Object.fromEntries(QS));
const misafir = (QS.get("misafir") || "").trim().slice(0, 60);

/* düğmeler */
const ik = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">${d}</svg>`;
const dugme = (cls, ad, d) => { const b = document.createElement("button"); b.type = "button"; b.className = "btn " + cls; b.innerHTML = ik(d) + `<span>${ad}</span>`; return b; };
const bL = dugme("lcv", "Katılım", '<path d="M3.5 8 12 3l8.5 5v11.5h-17z"/><path d="m8.5 13 2.6 2.6 4.6-5"/>');
const bP = dugme("prog", "Program", '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.4 2"/>');
const acts = $(".acts");
acts.prepend(bL); acts.insertBefore(bP, $("#notesBtn"));

/* kişiye özel selam */
if (misafir){
  const p = document.createElement("p"), b = document.createElement("b");
  p.id = "selam"; b.textContent = misafir; p.append("Sevgili ", b, ",");
  const k = $("#introKick"); if (k) k.before(p);
}

/* pencereler */
const pencere = (id, baslik, ic) => {
  const d = document.createElement("dialog");
  d.className = "ek"; d.id = id; d.setAttribute("aria-label", baslik);
  d.innerHTML = `<div class="ic"><header><h2>${baslik}</h2><button class="x" type="button" aria-label="Kapat">×</button></header>${ic}</div>`;
  document.body.append(d);
  d.querySelector(".x").onclick = () => d.close();
  d.addEventListener("click", e => { if (e.target === d) d.close(); });
  return d;
};
const dP = pencere("ekProg", "O gün", `<div class="say" id="ekSay"></div><section id="ekPr"><h3>Program</h3><ol></ol></section><section id="ekKi"><h3>Kıyafet</h3><p></p></section>`);
const dL = pencere("ekLcv", "Geliyor musunuz?", `
  <form novalidate>
    <fieldset class="sec" aria-label="Katılım">
      <label><input type="radio" name="gel" value="1" id="ekG1" checked><span>Geliyorum</span></label>
      <label><input type="radio" name="gel" value="0" id="ekG0"><span>Gelemiyorum</span></label>
    </fieldset>
    <label for="ekAd">Adınız soyadınız<input id="ekAd" maxlength="60" autocomplete="name"></label>
    <div class="kac" id="ekKac"><span>Kaç kişisiniz?</span><div><button type="button" aria-label="Azalt">−</button><output id="ekN">1</output><button type="button" aria-label="Artır">+</button></div></div>
    <label for="ekNot">Eklemek istedikleriniz<textarea id="ekNot" maxlength="200" rows="2" placeholder="Çocuk sandalyesi, alerji, özel istek…"></textarea></label>
    <p id="ekMsg" role="status"></p>
    <button class="yolla" type="submit">Cevabı gönder</button>
    <p class="kvkk" id="ekKv" hidden>Adınız ve cevabınız davet sahiplerine iletilir ve hazırlayan atölyenin Google hesabında saklanır.</p>
  </form>
  <div id="ekSon" hidden><p></p></div>`);
$("#ekAd").value = misafir;
$("#ekKv").hidden = !E.lcvUrl;
let kac = 1;
const [az, art] = dL.querySelectorAll(".kac button");
const yaz = () => { $("#ekN").textContent = kac; az.disabled = kac < 2; art.disabled = kac > 11; };
az.onclick = () => { kac = Math.max(1, kac - 1); yaz(); };
art.onclick = () => { kac = Math.min(12, kac + 1); yaz(); };
yaz();
const gelir = () => $("#ekG1").checked;
dL.querySelector(".sec").onchange = () => $("#ekKac").hidden = !gelir();
/* aynı kişi cevabını değiştirirse tabloda yeni satır açılmaz, eskisi güncellenir */
const cevapNo = ad => {
  const k = "lcv-" + location.pathname;
  let m = {}; try { m = JSON.parse(localStorage.getItem(k) || "{}"); } catch {}
  const a = ad.toLocaleLowerCase("tr");
  if (!m[a]){ m[a] = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2)); try { localStorage.setItem(k, JSON.stringify(m)); } catch {} }
  return m[a];
};
async function tabloya(v){
  const c = new AbortController(), z = setTimeout(() => c.abort(), 15000);
  try { return !!(await (await fetch(E.lcvUrl, { method: "POST", body: JSON.stringify(v), signal: c.signal })).json()).ok; }
  catch { return false; } finally { clearTimeout(z); }
}
dL.querySelector("form").onsubmit = async e => {
  e.preventDefault();
  const ad = $("#ekAd").value.trim(), not = $("#ekNot").value.trim(), Z = window.ZARF || {}, gel = gelir();
  if (!ad){ $("#ekMsg").textContent = "Lütfen adınızı yazın."; $("#ekAd").focus(); return; }
  $("#ekMsg").textContent = "";
  const son = $("#ekSon"), p = son.querySelector("p"), dg = dL.querySelector("button.yolla");
  let yazildi = false;
  if (E.lcvUrl){
    dg.disabled = true; dg.textContent = "Gönderiliyor…";
    yazildi = await tabloya({ lcv: 1, no: cevapNo(ad), ad, gel, kac: gel ? kac : 0, not });
    dg.disabled = false; dg.textContent = "Cevabı gönder";
    if (!yazildi && !E.lcvTel){ $("#ekMsg").textContent = "Gönderilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin."; return; }
  }
  son.querySelectorAll("a").forEach(a => a.remove());
  dL.querySelector("form").hidden = true; son.hidden = false;
  if (yazildi) p.textContent = gel ? `Teşekkürler ${ad}, cevabınız ulaştı. Görüşmek üzere!` : `Teşekkürler ${ad}, cevabınız ulaştı. Aramızda olamayacağınız için üzgünüz.`;
  else if (E.lcvTel){
    const m = `Merhaba ${Z.n1} & ${Z.n2}, ben ${ad}. ` + (gel ? `Davetinize ${kac} kişi geliyoruz.` : "Maalesef davetinize gelemiyorum.") + (not ? ` Not: ${not}` : "");
    p.textContent = "Cevabınız hazır. WhatsApp'ta gönder tuşuna bastığınızda çifte ulaşır.";
    const a = document.createElement("a");
    a.className = "yolla"; a.target = "_blank"; a.rel = "noopener"; a.style.marginTop = "16px";
    a.href = `https://wa.me/${E.lcvTel}?text=${encodeURIComponent(m)}`; a.textContent = "WhatsApp'ta gönder";
    son.append(a); a.focus();
  } else p.textContent = `Teşekkürler ${ad}. Bu bir önizleme: cevabınız kimseye gönderilmedi. Gerçek davetiyede çifte ulaşır.`;
};
bL.onclick = () => { dL.querySelector("form").hidden = false; $("#ekSon").hidden = true; dL.showModal(); };
let sayac = null;
bP.onclick = () => { ciz(); dP.showModal(); clearInterval(sayac); sayac = setInterval(say, 1000); };
dP.addEventListener("close", () => clearInterval(sayac));

function say(){
  const Z = window.ZARF; if (!Z) return;
  const k = Z.date - Date.now(), el = $("#ekSay");
  el.classList.toggle("bitti", k <= 0);
  if (k <= 0){ el.textContent = -k < (Z.hours || 3) * 36e5 ? "Şu an kutluyoruz!" : "O güzel gün geride kaldı. İyi ki vardınız."; return; }
  const s = Math.floor(k / 1000);
  el.innerHTML = [[Math.floor(s / 86400), "gün"], [Math.floor(s / 3600) % 24, "saat"], [Math.floor(s / 60) % 60, "dakika"], [s % 60, "saniye"]].map(([n, a]) => `<div><b>${n}</b><span>${a}</span></div>`).join("");
}
function ciz(){
  say();
  const ol = $("#ekPr ol"); ol.textContent = "";
  E.program.split("\n").map(x => x.trim()).filter(Boolean).slice(0, 12).forEach(x => {
    const m = /^(\d{1,2}[.:]\d{2})\s*[-–:]?\s*(.*)$/.exec(x), li = document.createElement("li"), b = document.createElement("b"), t = document.createElement("span");
    b.textContent = m ? m[1].replace(":", ".") : ""; t.textContent = m ? m[2] : x; li.append(b, t); ol.append(li);
  });
  $("#ekKi p").textContent = E.kiyafet;
  $("#ekPr").hidden = !E.program; $("#ekKi").hidden = !E.kiyafet;
}
window.ZARF_EK = ciz; ciz();
addEventListener("message", e => {
  const m = e.data;
  if (e.source === parent && m && m.type === "zarf:set" && m.data){ uygula(m.data); ciz(); }
});
}
