# RMA Portál & Reklamační modul ERP (TO-BE Prototyp – Ú6)

**Předmět:** Objektové modelování (Úloha 6 – Ověření procesu prototypem / AI návrhem)  
**Autoři:** Tobiáš Kade, Rostyslav Kolbasov  

## Popis aplikace
Jednoduchý spustitelný webový prototyp navržený na základě analytického zadání z **Ú5** a cílového BPMN procesu **TO-BE (Ú4)**. Aplikace demonstruje kompletní průchod reklamací bez nutnosti instalace backendu (data jsou uložena v `localStorage` prohlížeče).

### Pokryté role a moduly:
1. **RMA Portál (Zákazník):** Vyhledání objednávky, automatická kontrola 24měsíční záruky (`ST-01`), povinný checklist příslušenství (`FR-02`), okamžité zamítnutí po záruce (`FR-04`), generování štítku (`ST-02`) a online doplnění chybějících dílů (`UC-01a`).
2. **Sklad (Skladník):** Příjem zásilky čtečkou (`UC-02`), vyvolání automatické SMS/e-mail výzvy při nekompletnosti (`ST-03`), simulace vypršení 3denního časovače (`ST-04`) a expedice se skenem odchozího štítku (`UC-05`, `FR-18`).
3. **Servisní modul (Technik & DMN):** Diagnostika vady (`UC-03`), povinná fotodokumentace u mechanického poškození (`FR-11`), vestavěná rozhodovací tabulka DMN s politikou `Unique` (`BRT-01`), evidence opravy (`UC-04`) a přímé vystavení dobropisu mimo sklad (`ST-05`).
4. **SLA Dashboard & Audit:** Sledování 30denní zákonné lhůty (`FR-19`) a logování změn stavů (`NFR-07`).

## Jak spustit
Stačí otevřít soubor `index.html` v libovolném moderním prohlížeči nebo nasadit repozitář přes **GitHub Pages**.
