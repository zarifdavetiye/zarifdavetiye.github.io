/* Yönetim sayfasından kaldırılan şablonlar. Kayıt yerine ulaşılamazsa son bilinen seçim, o da yoksa bütün şablonlar gösterilir. */
{
  const yerel = h => /^(127\.0\.0\.1|localhost)$/.test(h);
  let U = (window.SITE || {}).vitrin || "";
  if (U && yerel(location.hostname) && !yerel(new URL(U).hostname)) U = "";   // yerel sınamalar canlı seçimden etkilenmesin
  const oku = () => { try { return JSON.parse(localStorage.getItem("zarif:gizli")) || []; } catch { return []; } };
  const dizi = x => Array.isArray(x) ? x.filter(i => typeof i === "string") : [];
  window.VITRIN = {
    adres: U,
    gizli: new Set(U ? dizi(oku()) : []),
    yaz(g){ this.gizli = new Set(dizi(g)); try { localStorage.setItem("zarif:gizli", JSON.stringify([...this.gizli])); } catch {} },
    /* seçim ekrandakinden farklıysa fn çağrılır */
    async tazele(fn){
      if (!U) return;
      try {
        const c = await (await fetch(U)).json();
        if (!c.ok || !Array.isArray(c.gizli)) return;
        const eski = [...this.gizli].sort().join();
        this.yaz(c.gizli);
        if ([...this.gizli].sort().join() !== eski) fn();
      } catch {}
    }
  };
}
