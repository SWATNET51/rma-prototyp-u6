# RMA Portál & Reklamační modul ERP (TO-BE Prototyp – Ú6)

**Předmět:** Objektové modelování (Úloha 6 – Ověření procesu prototypem / AI návrhem)  
**Autoři:** Tobiáš Kade, Rostyslav Kolbasov  
**Živá ukázka (GitHub Pages):** https://swatnet51.github.io/rma-prototyp-u6/  

## Popis aplikace
Jednoduchý spustitelný webový prototyp navržený na základě analytického zadání z **Ú5** a cílového BPMN procesu **TO-BE (Ú4)**. Aplikace demonstruje kompletní průchod reklamací bez nutnosti instalace backendu (data jsou uložena v `localStorage` prohlížeče).

### Přednahraná testovací data (demo případy)
Aby bylo možné ihned vyzkoušet všechny role bez nutnosti zakládat každou žádost od začátku, aplikace po prvním spuštění (a po kliknutí na **Resetovat demo data**) obsahuje dva ukázkové případy:
- **`RMA-2026-00101`** (Monitor UltraSharp 27" 4K) – ve stavu `CEKA_NA_BALIK` na záložce **2. Sklad** (připraveno k otestování příjmu nebo nekompletního balení).
- **`RMA-2026-00102`** (Notebook ProBook 15 G10) – ve stavu `K_DIAGNOSTICE` na záložce **3. Servis** (připraveno k otestování diagnostiky a vyhodnocení DMN tabulkou).

### Pokryté role a moduly
1. **RMA Portál (Zákazník):** Vyhledání objednávky, automatická kontrola 24měsíční záruky (`ST-01`), povinný checklist příslušenství (`FR-02`), okamžité zamítnutí po záruce (`FR-04`), generování štítku (`ST-02`) a online doplnění chybějících dílů (`UC-01a`).
2. **Sklad (Skladník):** Příjem zásilky čtečkou (`UC-02`), vyvolání automatické SMS/e-mail výzvy při nekompletnosti (`ST-03`), simulace vypršení 3denního časovače (`ST-04`) a expedice se skenem odchozího štítku (`UC-05`, `FR-18`).
3. **Servisní modul (Technik & DMN):** Diagnostika vady (`UC-03`), povinná fotodokumentace u mechanického poškození (`FR-11`), vestavěná rozhodovací tabulka DMN s politikou `Unique` (`BRT-01`), evidence opravy (`UC-04`) a přímé vystavení dobropisu mimo sklad (`ST-05`).
4. **SLA Dashboard & Audit:** Sledování 30denní zákonné lhůty (`FR-19`) a logování změn stavů (`NFR-07`).

## Jak spustit
Aplikace běží přímo online na **https://swatnet51.github.io/rma-prototyp-u6/**, případně stačí stáhnout soubory a otevřít `index.html` v libovolném moderním prohlížeči.
