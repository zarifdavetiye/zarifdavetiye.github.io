/* İki sayfanın ortak işleri: telefon çerçevesindeki şablonu ölçeklemek, iletişim düğmeleri */
{
  const S = window.SITE || {};

  /* 390x844 tasarlanan şablonu çerçeveye sığdır */
  const fit = scr => {
    const f = scr.querySelector("iframe");
    if (f) f.style.transform = `scale(${scr.clientWidth / 390})`;
  };
  const ro = new ResizeObserver(es => es.forEach(e => fit(e.target)));
  window.watchPhone = scr => { fit(scr); ro.observe(scr); };
  document.querySelectorAll(".phone .scr").forEach(watchPhone);

  /* iletişim: ayarlarda olmayan kanalın düğmesi gizli kalır */
  window.waLink = text => S.whatsapp ? `https://wa.me/${S.whatsapp}${text ? "?text=" + encodeURIComponent(text) : ""}` : "";
  document.querySelectorAll("[data-wa]").forEach(a => { if (S.whatsapp){ a.href = waLink(a.dataset.wa); a.hidden = false; } });
  document.querySelectorAll("[data-ig]").forEach(a => { if (S.instagram){ a.href = `https://ig.me/m/${S.instagram}`; a.hidden = false; } });
  document.querySelectorAll("[data-mail]").forEach(a => { if (S.eposta){ a.href = `mailto:${S.eposta}`; a.querySelector("span").textContent = S.eposta; a.hidden = false; } });
  const none = document.querySelector("[data-nocontact]");
  if (none) none.hidden = !!(S.whatsapp || S.instagram || S.eposta);
  document.querySelectorAll("[data-year]").forEach(e => e.textContent = new Date().getFullYear());
}
