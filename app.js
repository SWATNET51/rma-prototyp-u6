// ============================================================================
// RMA Portál & Reklamační modul ERP (TO-BE Prototyp Ú6)
// Autoři: Tobiáš Kade, Rostyslav Kolbasov
// ============================================================================

const STORAGE_KEY = "rma_prototype_u6_v1";

// Simulovaná databáze ERP (Objednávky a sklad)
const MOCK_ORDERS = [
  {
    cislo_objednavky: "OBJ-2026-1001",
    email: "jan.novak@email.cz",
    zakaznik: "Jan Novák",
    telefon: "+420 777 123 456",
    cislo_uctu: "123456789/0800",
    datum_nakupu: "2026-03-15",
    polozky: [
      {
        polozka_id: 101,
        kod_produktu: "NB-PRO-15",
        nazev_produktu: "Notebook ProBook 15 G10",
        cena_s_dph: 24990,
        zaruka_do: "2028-03-15",
        skladem_novy_kus: true,
        povinne_prislusenstvi: ["Napájecí adaptér 65W", "Originální USB-C kabel"]
      },
      {
        polozka_id: 102,
        kod_produktu: "MON-27-4K",
        nazev_produktu: 'Monitor UltraSharp 27" 4K',
        cena_s_dph: 11490,
        zaruka_do: "2028-03-15",
        skladem_novy_kus: false,
        povinne_prislusenstvi: ["Napájecí kabel", "DisplayPort kabel", "Stojan monitoru"]
      }
    ]
  },
  {
    cislo_objednavky: "OBJ-2024-0500",
    email: "petra.svobodova@email.cz",
    zakaznik: "Petra Svobodová",
    telefon: "+420 602 987 654",
    cislo_uctu: "987654321/0100",
    datum_nakupu: "2024-01-10",
    polozky: [
      {
        polozka_id: 201,
        kod_produktu: "AUD-BT-500",
        nazev_produktu: "Bezdrátová sluchátka SoundMax 500",
        cena_s_dph: 3290,
        zaruka_do: "2026-01-10", // Po záruce (aktuální datum 10.12.2026)
        skladem_novy_kus: true,
        povinne_prislusenstvi: ["Nabíjecí pouzdro", "USB-C kabel"]
      }
    ]
  }
];

function getInitialState() {
  const today = new Date("2026-12-10T10:00:00");
  const addDays = (d, n) => {
    const x = new Date(d);
    x.setDate(x.getDate() + n);
    return x.toISOString().slice(0, 10);
  };

  return {
    nextRmaNum: 103,
    cases: [
      {
        rma_kod: "RMA-2026-00101",
        cislo_objednavky: "OBJ-2026-1001",
        zakaznik: "Jan Novák",
        email: "jan.novak@email.cz",
        cislo_uctu: "123456789/0800",
        produkt: 'Monitor UltraSharp 27" 4K',
        kod_produktu: "MON-27-4K",
        cena_s_dph: 11490,
        skladem_novy_kus: false,
        povinne_prislusenstvi: ["Napájecí kabel", "DisplayPort kabel", "Stojan monitoru"],
        popis_vady: "Pruh vadných pixelů v pravé části obrazovky.",
        preferovane_reseni: "VYMENA",
        dopravce: "DPD",
        trasovaci_kod: "DPD-99281726",
        stav_reklamace: "CEKA_NA_BALIK",
        datum_podani: "2026-12-08",
        zakonna_lhuta_do: addDays(today, 28),
        dmn_vysledek: null,
        protokol: null,
        dobropis: null,
        foto_vady: null,
        stanovisko: null
      },
      {
        rma_kod: "RMA-2026-00102",
        cislo_objednavky: "OBJ-2026-1001",
        zakaznik: "Jan Novák",
        email: "jan.novak@email.cz",
        cislo_uctu: "123456789/0800",
        produkt: "Notebook ProBook 15 G10",
        kod_produktu: "NB-PRO-15",
        cena_s_dph: 24990,
        skladem_novy_kus: true,
        povinne_prislusenstvi: ["Napájecí adaptér 65W", "Originální USB-C kabel"],
        popis_vady: "Přehřívání a samovolné vypínání při zátěži.",
        preferovane_reseni: "OPRAVA",
        dopravce: "ZASILKOVNA",
        trasovaci_kod: "ZAS-44120987",
        stav_reklamace: "K_DIAGNOSTICE",
        datum_podani: "2026-12-05",
        zakonna_lhuta_do: addDays(today, 25),
        dmn_vysledek: null,
        protokol: null,
        dobropis: null,
        foto_vady: null,
        stanovisko: null
      }
    ],
    auditLog: [
      { time: "10.12.2026 09:00", rma: "SYSTEM", msg: "Inicializace demo dat TO-BE prototypu (RMA-2026-00101, RMA-2026-00102)." }
    ]
  };
}

let state = loadState();
let selectedOrder = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return getInitialState();
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  renderAll();
}

function addAudit(rma, msg) {
  const now = new Date();
  const ts = now.toLocaleDateString("cs-CZ") + " " + now.toLocaleTimeString("cs-CZ", { hour: "2-digit", minute: "2-digit" });
  state.auditLog.unshift({ time: ts, rma, msg });
}

function showToast(msg) {
  const container = document.getElementById("toast-container");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 4500);
}

// ============================================================================
// DMN ENGINE (rozhodovani_reklamace.dmn - Hit Policy: UNIQUE)
// ============================================================================
function evaluateDMN(opravitelne, ekonomickaOprava, skladem) {
  if (opravitelne === true && ekonomickaOprava === true) {
    return { result: "OPRAVA", rule: "Pravidlo 1: Vada je opravitelná a oprava je ekonomicky výhodná (< 50 % ceny)." };
  }
  if (opravitelne === true && ekonomickaOprava === false && skladem === true) {
    return { result: "VYMENA", rule: "Pravidlo 2: Oprava je ekonomicky nevýhodná, ale nový kus je skladem." };
  }
  if (opravitelne === true && ekonomickaOprava === false && skladem === false) {
    return { result: "DOBROPIS", rule: "Pravidlo 3: Oprava je ekonomicky nevýhodná a náhradní kus není skladem." };
  }
  if (opravitelne === false && skladem === true) {
    return { result: "VYMENA", rule: "Pravidlo 4: Vada je neopravitelná, nový kus je skladem." };
  }
  return { result: "DOBROPIS", rule: "Pravidlo 5: Vada je neopravitelná a náhradní kus není skladem." };
}

// ============================================================================
// TAB 1: ZÁKAZNÍK (RMA Portál)
// ============================================================================
window.fillDemoOrder = function(orderNum, email) {
  document.getElementById("inp-order").value = orderNum;
  document.getElementById("inp-email").value = email;
  document.getElementById("form-lookup").dispatchEvent(new Event("submit"));
};

document.getElementById("form-lookup").addEventListener("submit", (e) => {
  e.preventDefault();
  const orderNum = document.getElementById("inp-order").value.trim().toUpperCase();
  const email = document.getElementById("inp-email").value.trim().toLowerCase();

  const found = MOCK_ORDERS.find(o => o.cislo_objednavky === orderNum && o.email.toLowerCase() === email);
  const resBox = document.getElementById("order-result");

  if (!found) {
    resBox.classList.add("hidden");
    showToast("Objednávka nebyla nalezena. Použijte tlačítka rychlého předvyplnění.");
    return;
  }

  selectedOrder = found;
  resBox.classList.remove("hidden");
  document.getElementById("order-info-box").innerHTML =
    `<strong>Zákazník:</strong> ${found.zakaznik} (${found.email})<br>
     <strong>Datum nákupu:</strong> ${found.datum_nakupu} | <strong>Účet pro případnou vratku:</strong> ${found.cislo_uctu}`;

  const selProd = document.getElementById("sel-product");
  selProd.innerHTML = "";
  found.polozky.forEach((p, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = `${p.nazev_produktu} (${p.cena_s_dph.toLocaleString("cs-CZ")} Kč, záruka do ${p.zaruka_do})`;
    selProd.appendChild(opt);
  });

  renderSelectedProductDetails();
});

document.getElementById("sel-product").addEventListener("change", renderSelectedProductDetails);

function renderSelectedProductDetails() {
  if (!selectedOrder) return;
  const idx = document.getElementById("sel-product").value;
  const prod = selectedOrder.polozky[idx];
  const todayStr = "2026-12-10";
  const inWarranty = prod.zaruka_do >= todayStr;

  const wAlert = document.getElementById("warranty-alert");
  wAlert.classList.remove("hidden", "alert-danger", "alert-success");
  if (inWarranty) {
    wAlert.classList.add("alert-success");
    wAlert.textContent = `✓ Záruka platná do ${prod.zaruka_do} (ST-01 OK).`;
  } else {
    wAlert.classList.add("alert-danger");
    wAlert.textContent = `✕ Zboží je po záruční lhůtě (platnost skončila ${prod.zaruka_do}). Při odeslání bude případ okamžitě zamítnut online (FR-04).`;
  }

  const chkBox = document.getElementById("checklist-container");
  chkBox.innerHTML = "";
  prod.povinne_prislusenstvi.forEach((item, i) => {
    const lbl = document.createElement("label");
    lbl.className = "check-item";
    lbl.innerHTML = `<input type="checkbox" class="rma-chk" value="${item}" /> <span>Přiložím povinné příslušenství: <strong>${item}</strong></span>`;
    chkBox.appendChild(lbl);
  });
}

document.getElementById("form-submit-rma").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!selectedOrder) return;

  const idx = document.getElementById("sel-product").value;
  const prod = selectedOrder.polozky[idx];
  const todayStr = "2026-12-10";
  const inWarranty = prod.zaruka_do >= todayStr;

  const rmaCode = `RMA-2026-00${state.nextRmaNum++}`;
  const outBox = document.getElementById("customer-output-box");

  // ST-01: Záruka neplatná -> okamžité online zamítnutí (FR-04 / AC-01)
  if (!inWarranty) {
    const newCase = {
      rma_kod: rmaCode,
      cislo_objednavky: selectedOrder.cislo_objednavky,
      zakaznik: selectedOrder.zakaznik,
      email: selectedOrder.email,
      cislo_uctu: selectedOrder.cislo_uctu,
      produkt: prod.nazev_produktu,
      kod_produktu: prod.kod_produktu,
      cena_s_dph: prod.cena_s_dph,
      skladem_novy_kus: prod.skladem_novy_kus,
      povinne_prislusenstvi: prod.povinne_prislusenstvi,
      popis_vady: document.getElementById("inp-defect").value.trim() || "Neuvedeno",
      preferovane_reseni: document.getElementById("sel-preference").value,
      dopravce: "-",
      trasovaci_kod: "-",
      stav_reklamace: "ZAMITNUTO_ONLINE",
      datum_podani: todayStr,
      zakonna_lhuta_do: todayStr,
      dmn_vysledek: "ZAMITNUTO_ONLINE",
      protokol: null,
      dobropis: null
    };
    state.cases.unshift(newCase);
    addAudit(rmaCode, `ST-01: Okamžité zamítnutí online (po záruce od ${prod.zaruka_do}). Odeslán e-mail zákazníkovi.`);
    saveState();

    outBox.className = "alert alert-danger";
    outBox.innerHTML = `<strong>Reklamace ${rmaCode} zamítnuta online (FR-04)</strong><br>
      Důvod: Uplynula 24měsíční záruční doba (${prod.zaruka_do}). Přepravní štítek nebyl vygenerován a potvrzení bylo odesláno na ${selectedOrder.email}.`;
    showToast("ST-01: Reklamace po záruce okamžitě zamítnuta online.");
    return;
  }

  // UC-01 A2: Ověření checklistu
  const checks = Array.from(document.querySelectorAll(".rma-chk"));
  const allChecked = checks.every(c => c.checked);
  if (!allChecked) {
    showToast("CHYBA (UC-01 A2): Musíte zaškrtnout všechny položky povinného příslušenství!");
    return;
  }

  // ST-02: Založení případu a štítek
  const carrier = document.getElementById("sel-carrier").value;
  const tracking = (carrier === "ZASILKOVNA" ? "ZAS-" : "DPD-") + Math.floor(10000000 + Math.random() * 89999999);
  const newCase = {
    rma_kod: rmaCode,
    cislo_objednavky: selectedOrder.cislo_objednavky,
    zakaznik: selectedOrder.zakaznik,
    email: selectedOrder.email,
    cislo_uctu: selectedOrder.cislo_uctu,
    produkt: prod.nazev_produktu,
    kod_produktu: prod.kod_produktu,
    cena_s_dph: prod.cena_s_dph,
    skladem_novy_kus: prod.skladem_novy_kus,
    povinne_prislusenstvi: prod.povinne_prislusenstvi,
    popis_vady: document.getElementById("inp-defect").value.trim(),
    preferovane_reseni: document.getElementById("sel-preference").value,
    dopravce: carrier,
    trasovaci_kod: tracking,
    stav_reklamace: "CEKA_NA_BALIK",
    datum_podani: todayStr,
    zakonna_lhuta_do: "2027-01-09",
    dmn_vysledek: null,
    protokol: null,
    dobropis: null,
    foto_vady: null,
    stanovisko: null
  };
  state.cases.unshift(newCase);
  addAudit(rmaCode, `ST-02: Založen případ (${prod.nazev_produktu}), vygenerován štítek ${carrier} (${tracking}).`);
  saveState();

  outBox.className = "alert alert-success";
  outBox.innerHTML = `<strong>Reklamace ${rmaCode} úspěšně založena!</strong><br>
    Dopravce: <strong>${carrier}</strong> | Kód zásilky: <strong>${tracking}</strong><br>
    <button type="button" class="btn btn-xs btn-primary mt-16" onclick="openLabelModal('${rmaCode}')">📄 Zobrazit / Stáhnout PDF štítek</button>`;
  showToast(`RMA ${rmaCode} založena. Přepněte se do záložky Sklad pro příjem balíku.`);
});

window.confirmSupplement = function(rmaCode) {
  const c = state.cases.find(x => x.rma_kod === rmaCode);
  if (!c) return;
  c.stav_reklamace = "CEKA_NA_BALIK";
  addAudit(rmaCode, "UC-01a (FR-09): Zákazník potvrdil doposlání chybějícího příslušenství. Zásilka vrácena na příjem skladu.");
  saveState();
  showToast(`Doplnění pro ${rmaCode} potvrzeno. Skladník může balík znovu ověřit.`);
};

// ============================================================================
// TAB 2: SKLAD (Skladník)
// ============================================================================
document.getElementById("btn-scan-rma").addEventListener("click", () => {
  const code = document.getElementById("inp-scan-rma").value.trim().toUpperCase();
  const c = state.cases.find(x => x.rma_kod === code && x.stav_reklamace === "CEKA_NA_BALIK");
  if (!c) {
    showToast("Kód nenalezen ve frontě příjmu (CEKA_NA_BALIK).");
    return;
  }
  showToast(`Naskenováno (FR-06 < 0.5s): ${c.rma_kod} – ${c.produkt}`);
});

window.warehouseMarkComplete = function(rmaCode) {
  const c = state.cases.find(x => x.rma_kod === rmaCode);
  if (!c) return;
  c.stav_reklamace = "K_DIAGNOSTICE";
  addAudit(rmaCode, "UC-02: Skladník potvrdil kompletnost balení. Případ předán do fronty Servisního technika.");
  saveState();
  showToast(`${rmaCode} předáno technikovi k diagnostice.`);
};

window.warehouseMarkIncomplete = function(rmaCode) {
  const c = state.cases.find(x => x.rma_kod === rmaCode);
  if (!c) return;
  c.stav_reklamace = "CEKA_NA_DOPLNENI";
  addAudit(rmaCode, "ST-03: Nekompletní balení. Odeslána automatická SMS/e-mail výzva zákazníkovi, spuštěn 3denní časovač.");
  saveState();
  showToast(`ST-03: Výzva k doplnění pro ${rmaCode} odeslána (lhůta 72 hod).`);
};

window.simulateTimerExpired = function(rmaCode) {
  const c = state.cases.find(x => x.rma_kod === rmaCode);
  if (!c) return;
  c.stav_reklamace = "K_EXPEDICI";
  c.dmn_vysledek = "ZAMITNUTO_NEKOMPLETNI";
  c.protokol = {
    cislo: "PROT-" + rmaCode.slice(-5),
    typ: "ZAMITNUTI",
    duvod: "Vypršela 3denní lhůta pro doplnění povinného příslušenství (ST-04).",
    datum: "2026-12-10"
  };
  addAudit(rmaCode, "Timer 3 dny vypršel -> ST-04: Automaticky vygenerován zamítavý protokol, případ přesunut k expedici zpět.");
  saveState();
  showToast(`Lhůta vypršela! ST-04 vygeneroval zamítavý protokol pro ${rmaCode}.`);
};

window.warehouseShip = function(rmaCode) {
  const c = state.cases.find(x => x.rma_kod === rmaCode);
  if (!c) return;
  c.stav_reklamace = "UZAVRENO";
  addAudit(rmaCode, `UC-05 (FR-18): Skladník naskenoval odchozí štítek a předal zásilku dopravci. Stav automaticky UZAVRENO, protokol odeslán e-mailem.`);
  saveState();
  showToast(`Případ ${rmaCode} expedován a automaticky uzavřen!`);
};

window.warehouseOutOfStockFallback = function(rmaCode) {
  const c = state.cases.find(x => x.rma_kod === rmaCode);
  if (!c) return;
  c.dmn_vysledek = "DOBROPIS";
  c.stav_reklamace = "UZAVRENO";
  c.dobropis = {
    cislo: "DOB-" + rmaCode.slice(-5),
    castka: c.cena_s_dph,
    ucet: c.cislo_uctu
  };
  c.protokol = {
    cislo: "PROT-" + rmaCode.slice(-5),
    typ: "UZNANI",
    duvod: "Náhradní kus fyzicky nedostupný na skladě (UC-05 A1) -> vystaven dobropis.",
    datum: "2026-12-10"
  };
  addAudit(rmaCode, `UC-05 A1 -> ST-05: Náhradní kus chybí na skladě. Vystaven dobropis na ${c.cena_s_dph} Kč na účet ${c.cislo_uctu}, případ UZAVRENO.`);
  saveState();
  showToast(`UC-05 A1: Přepnuto na dobropis (${c.cena_s_dph} Kč) a uzavřeno.`);
};

// ============================================================================
// TAB 3: SERVISNÍ TECHNIK & DMN
// ============================================================================
window.submitDiagnostics = function(rmaCode) {
  const c = state.cases.find(x => x.rma_kod === rmaCode);
  if (!c) return;

  const isWarrantyDefect = document.getElementById(`diag-warranty-${rmaCode}`).value === "true";
  const note = document.getElementById(`diag-note-${rmaCode}`).value.trim() || "Standardní diagnostika vady.";

  // A1: Neoprávněná reklamace -> fotodokumentace + ST-04
  if (!isWarrantyDefect) {
    const photoInput = document.getElementById(`diag-photo-${rmaCode}`);
    const hasPhoto = photoInput && (photoInput.files.length > 0 || photoInput.dataset.demoPhoto === "1");
    if (!hasPhoto) {
      showToast("CHYBA (FR-11): Při zamítnutí vady musíte nahrát fotografii poškození!");
      return;
    }
    c.stanovisko = { zarucni_vada: false, popis: note };
    c.dmn_vysledek = "ZAMITNUTO_POSKOZENI";
    c.stav_reklamace = "K_EXPEDICI";
    c.protokol = {
      cislo: "PROT-" + rmaCode.slice(-5),
      typ: "ZAMITNUTI",
      duvod: `Nezáruční mechanické poškození: ${note} (přiložena fotodokumentace).`,
      datum: "2026-12-10"
    };
    addAudit(rmaCode, "UC-03 A1 -> ST-04: Zamítnuto technikem (mechanické poškození + foto). Vygenerován zamítavý protokol, předáno k expedici.");
    saveState();
    showToast(`${rmaCode} zamítnuto s fotodokumentací, předáno skladu k odeslání zpět.`);
    return;
  }

  // Záruční vada -> DMN Engine (BRT-01)
  const opravitelne = document.getElementById(`dmn-rep-${rmaCode}`).value === "true";
  const eko = document.getElementById(`dmn-eco-${rmaCode}`).value === "true";
  const skladem = document.getElementById(`dmn-stock-${rmaCode}`).value === "true";

  const dmn = evaluateDMN(opravitelne, eko, skladem);
  c.stanovisko = { zarucni_vada: true, popis: note, dmn_rule: dmn.rule };
  c.dmn_vysledek = dmn.result;

  if (dmn.result === "DOBROPIS") {
    // ST-05: Přímý dobropis bez skladu (AC-08)
    c.stav_reklamace = "UZAVRENO";
    c.dobropis = {
      cislo: "DOB-" + rmaCode.slice(-5),
      castka: c.cena_s_dph,
      ucet: c.cislo_uctu
    };
    c.protokol = {
      cislo: "PROT-" + rmaCode.slice(-5),
      typ: "UZNANI",
      duvod: `Uznaná vada. ${dmn.rule} Vystaven dobropis.`,
      datum: "2026-12-10"
    };
    addAudit(rmaCode, `BRT-01 (DMN) -> DOBROPIS -> ST-05: Automaticky vystaven dobropis ${c.cena_s_dph} Kč na účet ${c.cislo_uctu} (mimo sklad). Stav UZAVRENO.`);
    showToast(`DMN: Vrácení peněz! ST-05 vystavil dobropis a uzavřel případ.`);
  } else if (dmn.result === "VYMENA") {
    // Paralelní ST-06 + K_EXPEDICI
    c.stav_reklamace = "K_EXPEDICI";
    c.protokol = {
      cislo: "PROT-" + rmaCode.slice(-5),
      typ: "UZNANI",
      duvod: `Uznaná vada. ${dmn.rule} Schválena výměna za nový kus.`,
      datum: "2026-12-10"
    };
    addAudit(rmaCode, `BRT-01 (DMN) -> VYMENA -> Paralelně ST-06 (protokol) + UC-05 (vyskladnění nového kusu).`);
    showToast(`DMN: Výměna kus za kus! Protokol vygenerován, předáno skladu.`);
  } else {
    // OPRAVA -> UC-04
    c.stav_reklamace = "V_OPRAVE";
    addAudit(rmaCode, `BRT-01 (DMN) -> OPRAVA: Případ zařazen do opravy u servisního technika (UC-04).`);
    showToast(`DMN: Oprava! Případ přesunut do fronty probíhajících oprav.`);
  }
  saveState();
};

window.toggleDiagFields = function(rmaCode) {
  const val = document.getElementById(`diag-warranty-${rmaCode}`).value === "true";
  document.getElementById(`diag-dmn-box-${rmaCode}`).classList.toggle("hidden", !val);
  document.getElementById(`diag-photo-box-${rmaCode}`).classList.toggle("hidden", val);
};

window.attachDemoPhoto = function(rmaCode) {
  const inp = document.getElementById(`diag-photo-${rmaCode}`);
  inp.dataset.demoPhoto = "1";
  document.getElementById(`photo-status-${rmaCode}`).textContent = "✓ Přiložena demo fotografie (poskozeni_sasi.jpg)";
};

window.finishRepair = function(rmaCode) {
  const c = state.cases.find(x => x.rma_kod === rmaCode);
  if (!c) return;
  const repairNote = document.getElementById(`repair-note-${rmaCode}`).value.trim() || "Výměna vadného modulu, otestováno.";
  c.stav_reklamace = "K_EXPEDICI";
  c.protokol = {
    cislo: "PROT-" + rmaCode.slice(-5),
    typ: "UZNANI",
    duvod: `Záruční oprava úspěšně dokončena: ${repairNote}`,
    datum: "2026-12-10"
  };
  addAudit(rmaCode, `UC-04 -> Paralelně ST-06 (vygenerován uznávací protokol) + UC-05 (předáno skladu k expedici).`);
  saveState();
  showToast(`Oprava ${rmaCode} dokončena! ST-06 vygeneroval protokol, sklad může expedovat.`);
};

// ============================================================================
// MODALS (Náhledu štítku, protokolu, dobropisu)
// ============================================================================
window.openLabelModal = function(rmaCode) {
  const c = state.cases.find(x => x.rma_kod === rmaCode);
  if (!c) return;
  document.getElementById("modal-title").textContent = `Přepravní štítek – ${c.rma_kod}`;
  document.getElementById("modal-body").innerHTML = `
    <div class="doc-preview">
      <h4>ZPĚTNÝ PŘEPRAVNÍ ŠTÍTEK (${c.dopravce})</h4>
      <p><strong>RMA Kód:</strong> ${c.rma_kod}<br>
         <strong>Trasovací číslo:</strong> ${c.trasovaci_kod}<br>
         <strong>Odesílatel:</strong> ${c.zakaznik} (${c.email})<br>
         <strong>Příjemce:</strong> Reklamační centrum E-shop, Hradec Králové</p>
      <p style="font-family: monospace; font-size: 18px; letter-spacing: 3px; background: #f1f5f9; padding: 8px; text-align: center;">
        ||||| ${c.rma_kod} |||||
      </p>
      <p class="muted">Povinné příslušenství v balíku: ${c.povinne_prislusenstvi.join(", ")}</p>
    </div>`;
  document.getElementById("doc-modal").classList.remove("hidden");
};

window.openProtocolModal = function(rmaCode) {
  const c = state.cases.find(x => x.rma_kod === rmaCode);
  if (!c || !c.protokol) return;
  document.getElementById("modal-title").textContent = `Reklamační protokol – ${c.protokol.cislo}`;
  document.getElementById("modal-body").innerHTML = `
    <div class="doc-preview">
      <h4>REKLAMAČNÍ PROTOKOL č. ${c.protokol.cislo} (${c.protokol.typ})</h4>
      <p><strong>RMA Kód:</strong> ${c.rma_kod} | <strong>Objednávka:</strong> ${c.cislo_objednavky}<br>
         <strong>Zákazník:</strong> ${c.zakaznik}<br>
         <strong>Zboží:</strong> ${c.produkt} (${c.kod_produktu})<br>
         <strong>Datum vystavení:</strong> ${c.protokol.datum}</p>
      <p><strong>Výsledek a zdůvodnění:</strong><br>${c.protokol.duvod}</p>
      ${c.dobropis ? `<hr><p><strong>Vystaven dobropis č. ${c.dobropis.cislo}:</strong> Částka <strong>${c.dobropis.castka.toLocaleString("cs-CZ")} Kč</strong> odeslána na účet <strong>${c.dobropis.ucet}</strong>.</p>` : ""}
    </div>`;
  document.getElementById("doc-modal").classList.remove("hidden");
};

window.closeModal = function() {
  document.getElementById("doc-modal").classList.add("hidden");
};

// ============================================================================
// RENDERING UI
// ============================================================================
function getStatusBadge(status) {
  const map = {
    "CEKA_NA_BALIK": ["Čeká na balík", "pill-blue"],
    "CEKA_NA_DOPLNENI": ["Čeká na doplnění (72h)", "pill-amber"],
    "K_DIAGNOSTICE": ["K diagnostice", "pill-purple"],
    "V_OPRAVE": ["V opravě", "pill-teal"],
    "K_EXPEDICI": ["K expedici", "pill-amber"],
    "UZAVRENO": ["Uzavřeno", "pill-green"],
    "ZAMITNUTO_ONLINE": ["Zamítnuto online", "pill-red"]
  };
  const [lbl, cls] = map[status] || [status, "pill-gray"];
  return `<span class="pill ${cls}">${lbl}</span>`;
}

function renderAll() {
  const incoming = state.cases.filter(c => c.stav_reklamace === "CEKA_NA_BALIK");
  const waiting = state.cases.filter(c => c.stav_reklamace === "CEKA_NA_DOPLNENI");
  const outgoing = state.cases.filter(c => c.stav_reklamace === "K_EXPEDICI");
  const diag = state.cases.filter(c => c.stav_reklamace === "K_DIAGNOSTICE");
  const repair = state.cases.filter(c => c.stav_reklamace === "V_OPRAVE");
  const closed = state.cases.filter(c => c.stav_reklamace === "UZAVRENO" || c.stav_reklamace === "ZAMITNUTO_ONLINE");

  // Badges
  document.getElementById("badge-warehouse").textContent = incoming.length + waiting.length + outgoing.length;
  document.getElementById("badge-service").textContent = diag.length + repair.length;
  document.getElementById("badge-total").textContent = state.cases.length;

  // Customer Supplement List
  const supEl = document.getElementById("customer-supplement-list");
  supEl.innerHTML = waiting.length === 0
    ? `<div class="empty-state">Žádný případ momentálně nečeká na doplnění příslušenství.</div>`
    : waiting.map(c => `
      <div class="queue-item">
        <div class="queue-item-head">
          <span class="rma-code">${c.rma_kod} – ${c.produkt}</span>
          ${getStatusBadge(c.stav_reklamace)}
        </div>
        <div class="muted">Chybějící příslušenství z checklistu: ${c.povinne_prislusenstvi.join(", ")}</div>
        <button class="btn btn-success btn-xs" onclick="confirmSupplement('${c.rma_kod}')">
          ✓ Potvrdit doposlání příslušenství (UC-01a)
        </button>
      </div>`).join("");

  // Warehouse Incoming
  const inEl = document.getElementById("warehouse-incoming-list");
  inEl.innerHTML = incoming.length === 0
    ? `<div class="empty-state">Žádné zásilky nečekají na příjem.</div>`
    : incoming.map(c => `
      <div class="queue-item">
        <div class="queue-item-head">
          <span class="rma-code">${c.rma_kod} (${c.dopravce}: ${c.trasovaci_kod})</span>
          ${getStatusBadge(c.stav_reklamace)}
        </div>
        <div><strong>Produkt:</strong> ${c.produkt} | <strong>Zákazník:</strong> ${c.zakaznik}</div>
        <div class="muted">Očekávaný checklist: ${c.povinne_prislusenstvi.join(", ")}</div>
        <div class="action-row">
          <button class="btn btn-success btn-xs" onclick="warehouseMarkComplete('${c.rma_kod}')">✓ Obsah kompletní → Servis</button>
          <button class="btn btn-warning btn-xs" onclick="warehouseMarkIncomplete('${c.rma_kod}')">⚠ Nekompletní → Výzva (ST-03)</button>
        </div>
      </div>`).join("");

  // Warehouse Waiting (Timer 3 days)
  const waitEl = document.getElementById("warehouse-waiting-list");
  waitEl.innerHTML = waiting.length === 0
    ? `<div class="empty-state">Žádné případy v čekací lhůtě 72 hodin.</div>`
    : waiting.map(c => `
      <div class="queue-item">
        <div class="queue-item-head">
          <span class="rma-code">${c.rma_kod} – ${c.produkt}</span>
          ${getStatusBadge(c.stav_reklamace)}
        </div>
        <div class="muted">Zákazník ${c.zakaznik} byl vyzván přes SMS/e-mail. Čeká se na reakci (max 3 dny).</div>
        <div class="action-row">
          <button class="btn btn-danger btn-xs" onclick="simulateTimerExpired('${c.rma_kod}')">⏱ Simulovat vypršení 3 dnů (ST-04)</button>
        </div>
      </div>`).join("");

  // Warehouse Outgoing
  const outEl = document.getElementById("warehouse-outgoing-list");
  outEl.innerHTML = outgoing.length === 0
    ? `<div class="empty-state">Žádné zásilky k expedici.</div>`
    : outgoing.map(c => `
      <div class="queue-item">
        <div class="queue-item-head">
          <span class="rma-code">${c.rma_kod} – ${c.produkt}</span>
          <span class="pill pill-blue">${c.dmn_vysledek}</span>
        </div>
        <div class="muted">Protokol: <strong>${c.protokol ? c.protokol.cislo : "-"}</strong> (${c.protokol ? c.protokol.typ : ""})</div>
        <div class="action-row">
          <button class="btn btn-secondary btn-xs" onclick="openProtocolModal('${c.rma_kod}')">📄 Náhled protokolu</button>
          <button class="btn btn-primary btn-xs" onclick="warehouseShip('${c.rma_kod}')">📦 Naskenovat štítek a expedovat (FR-18)</button>
          ${c.dmn_vysledek === "VYMENA" ? `<button class="btn btn-warning btn-xs" onclick="warehouseOutOfStockFallback('${c.rma_kod}')">⚠ Kus není skladem (UC-05 A1)</button>` : ""}
        </div>
      </div>`).join("");

  // Service Diagnostics
  const diagEl = document.getElementById("service-diag-list");
  diagEl.innerHTML = diag.length === 0
    ? `<div class="empty-state">Fronta k diagnostice je prázdná.</div>`
    : diag.map(c => `
      <div class="queue-item">
        <div class="queue-item-head">
          <span class="rma-code">${c.rma_kod} – ${c.produkt}</span>
          ${getStatusBadge(c.stav_reklamace)}
        </div>
        <div class="muted">Závada dle zákazníka: "${c.popis_vady}" | Cena: ${c.cena_s_dph.toLocaleString("cs-CZ")} Kč</div>

        <div class="form-row mt-16">
          <div class="form-group">
            <label>Záruční vada? (UC-03)</label>
            <select id="diag-warranty-${c.rma_kod}" onchange="toggleDiagFields('${c.rma_kod}')">
              <option value="true">ANO – oprávněná reklamace (spustit DMN)</option>
              <option value="false">NE – mechanické poškození (zamítnout + foto)</option>
            </select>
          </div>
          <div class="form-group">
            <label>Technické stanovisko</label>
            <input type="text" id="diag-note-${c.rma_kod}" placeholder="Zjištění technika..." />
          </div>
        </div>

        <div id="diag-dmn-box-${c.rma_kod}" class="checklist-box">
          <strong>Vstupy pro DMN tabulku (BRT-01):</strong>
          <div class="form-row mt-16">
            <div class="form-group">
              <label>Opravitelné v servisu?</label>
              <select id="dmn-rep-${c.rma_kod}">
                <option value="true">true (ANO)</option>
                <option value="false">false (NE)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Náklady &lt; 50 % ceny?</label>
              <select id="dmn-eco-${c.rma_kod}">
                <option value="true">true (ANO)</option>
                <option value="false">false (NE)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Kus skladem?</label>
              <select id="dmn-stock-${c.rma_kod}">
                <option value="true" ${c.skladem_novy_kus ? "selected" : ""}>true (ANO)</option>
                <option value="false" ${!c.skladem_novy_kus ? "selected" : ""}>false (NE)</option>
              </select>
            </div>
          </div>
        </div>

        <div id="diag-photo-box-${c.rma_kod}" class="checklist-box hidden">
          <label>Fotodokumentace poškození (povinné pro FR-11):</label>
          <input type="file" id="diag-photo-${c.rma_kod}" accept="image/*" />
          <button type="button" class="btn btn-xs btn-secondary mt-16" onclick="attachDemoPhoto('${c.rma_kod}')">📎 Přiložit testovací foto</button>
          <span id="photo-status-${c.rma_kod}" class="muted"></span>
        </div>

        <div class="action-row">
          <button class="btn btn-primary btn-xs" onclick="submitDiagnostics('${c.rma_kod}')">Uložit diagnostiku a vyhodnotit (DMN / ST-04)</button>
        </div>
      </div>`).join("");

  // Service Repair Queue
  const repEl = document.getElementById("service-repair-list");
  repEl.innerHTML = repair.length === 0
    ? `<div class="empty-state">Žádné probíhající opravy.</div>`
    : repair.map(c => `
      <div class="queue-item">
        <div class="queue-item-head">
          <span class="rma-code">${c.rma_kod} – ${c.produkt}</span>
          ${getStatusBadge(c.stav_reklamace)}
        </div>
        <div class="form-group">
          <label>Záznam o provedené opravě (FR-14)</label>
          <input type="text" id="repair-note-${c.rma_kod}" placeholder="Výměna teplovodivé pasty a ventilátoru..." />
        </div>
        <button class="btn btn-success btn-xs" onclick="finishRepair('${c.rma_kod}')">✓ Oprava dokončena → ST-06 + Expedice</button>
      </div>`).join("");

  // Dashboard KPIs
  document.getElementById("kpi-grid").innerHTML = `
    <div class="kpi-card"><div class="kpi-val">${state.cases.length}</div><div class="kpi-lbl">Celkem RMA případů</div></div>
    <div class="kpi-card"><div class="kpi-val">${diag.length + repair.length + incoming.length + outgoing.length}</div><div class="kpi-lbl">Aktivně rozpracováno</div></div>
    <div class="kpi-card"><div class="kpi-val">${waiting.length}</div><div class="kpi-lbl">Čeká na doplnění (72h)</div></div>
    <div class="kpi-card"><div class="kpi-val">${closed.length}</div><div class="kpi-lbl">Uzavřeno / Vyřízeno</div></div>`;

  // Dashboard Table
  const tbody = document.querySelector("#tbl-all-rma tbody");
  tbody.innerHTML = state.cases.map(c => `
    <tr>
      <td><strong>${c.rma_kod}</strong><br><span class="muted">${c.datum_podani}</span></td>
      <td>${c.zakaznik}<br><span class="muted">${c.produkt}</span></td>
      <td>${getStatusBadge(c.stav_reklamace)}</td>
      <td>${c.dmn_vysledek || "-"}</td>
      <td><span class="pill pill-green">25–30 dní</span><br><span class="muted">do ${c.zakonna_lhuta_do}</span></td>
      <td>
        ${c.trasovaci_kod !== "-" ? `<button class="btn btn-xs btn-secondary" onclick="openLabelModal('${c.rma_kod}')">Štítek</button>` : ""}
        ${c.protokol ? `<button class="btn btn-xs btn-secondary" onclick="openProtocolModal('${c.rma_kod}')">Protokol${c.dobropis ? " + Dobropis" : ""}</button>` : ""}
      </td>
    </tr>`).join("");

  // Audit Log
  document.getElementById("audit-log-box").innerHTML = state.auditLog.map(a =>
    `<div class="audit-entry"><span class="audit-time">[${a.time}]</span> <strong>${a.rma}:</strong> ${a.msg}</div>`
  ).join("");
}

// Tab switching & Reset
document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

document.getElementById("btn-reset").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  state = getInitialState();
  selectedOrder = null;

  // Vyčištění formulářů a výstupních boxů v UI
  document.getElementById("form-lookup").reset();
  document.getElementById("form-submit-rma").reset();
  document.getElementById("order-result").classList.add("hidden");
  document.getElementById("warranty-alert").classList.add("hidden");
  document.getElementById("inp-scan-rma").value = "";

  const outBox = document.getElementById("customer-output-box");
  outBox.className = "empty-state";
  outBox.textContent = "Zde se zobrazí vygenerovaný přepravní štítek, případně okamžité zamítnutí po záruce.";

  closeModal();
  saveState();
  showToast("Demo data i formuláře byly obnoveny do výchozího stavu.");
});

// Init
renderAll();
