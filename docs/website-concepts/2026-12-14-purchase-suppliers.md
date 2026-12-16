# Inkoop: leverancierstotalen en een aparte voorbeeldbestellijst

Dit concept actualiseert Inkoop → Besteladvies en Te bestellen in de publieke, fictieve demo. Het bevat geen nieuwsbericht: een gerichte aansluiting van een bestaande interface en de bijbehorende voorbeeldhandeling rechtvaardigt geen afzonderlijk nieuwsartikel. De bestaande nieuws-wachtrij is gecontroleerd; alle vier onderwerpen zijn al gepubliceerd. Bestaande artikelen, URL’s en publicatiedatums blijven ongewijzigd.

## Gepubliceerde bron

Bron: opticore-intern@0be334571f7dd514dac0b46dd05e3ffae5915bdf. Deploy VPS-run 49189247916 is geslaagd. De gedeelde leverancierkop is opgeleverd in b02fbd512db4ab041bf7199ee44ea173eec5ce1c. Referenties: main.py, purchase_volume.py, purchase_weights.py, freight_rates.py, static/style.css en static/purchase_volume.css. De native browsertest tests/purchase_planning_supplier_ui.cjs controleert beide tabbladen op 320, 393, 668, 820, 1024, 1194 en 1440 pixels met mockgegevens; geen productiegegevens of echte acties.

De publieke demo had één vlakke lijst en toonde onder Te bestellen opnieuw berekende adviezen. De kandidaat groepeert per leverancier met dezelfde native gridindeling: naam links, SKU’s, aantallen, waarde, verpakkingsgewicht, volume, palletinschatting en drie vrachtindicaties. De kaart is uitklapbaar; acties in de kop klappen haar niet open. Bij ontbrekende verpakkingsgegevens verschijnt geen schijnbaar volledige vrachtprijs. Er is geen verzonnen leveranciersscore: de demo meldt dat prestatiegegevens ontbreken.

De stijlreferentie bevat een SHA256 van de overgenomen native leverancierkop. De adapter voegt de bestaande demokleuren, lichtmodus, toegankelijke bediening en lokale fictieve data toe. Verpakkingsgegevens zijn eigen fictieve waarden. De starttarieven van 6,35 / 3,46 / 2,65 EUR per kg volgen de bron; bedragen zijn uitdrukkelijk indicatief, zonder toeslagen, minima of invoerkosten. De rekenpallet van 1,44 m³ is geen laadplan of offerte.

## Lokale handelingen

Alles naar te bestellen bewaart een aparte lijst. Herhaald toevoegen verdubbelt geen regels. De lijst is per leverancier te openen; aantallen, inkoopwaarde en logistieke totalen worden samen bijgewerkt. Verwijderen en Leeg raken uitsluitend de gekozen lijstregels. Bestel leverancier vraagt eerst bevestiging. Alleen na die bevestiging komen de regels als fictieve, bevestigde inkoop bij In bestelling; de lijstregels verdwijnen. Voorraad, fysieke ontvangst en omzet wijzigen niet. De bestaande ontvangstsimulatie blijft een aparte handeling.

De CSV-export volgt de zichtbare advies- of bestellijst, inclusief aantallen en inkoopwaarde. De bestaande veilige CSV-codering blijft gelden.

PDF order toont uitsluitend een lokaal documentvoorbeeld met fictieve SKU’s, aantallen en waarden. Het is geen externe PDF-service, leveranciersbericht of echte bestelling. Annuleren en Escape voeren geen bestelling uit. Geopende kaarten en toetsenbordfocus blijven bij aantalwijzigingen behouden. Reset en herladen herstellen de fictieve beginstatus. Er worden geen productie-API’s, mails, uploads of externe transacties aangeroepen.

## Beelden en talen

De bestaande inkoopgalerij krijgt één extra detailopname: vijf scènes, ieder werkelijk gerenderd op telefoon, tablet en desktop in Nederlands, Engels, Duits en Frans. Dit zijn 60 inkoopbeelden, opgenomen via de bestaande capturebuild. De oorspronkelijke vier routes blijven beschikbaar; de bestellijst begint bewust leeg. Voor de private dashboardreview worden daarnaast de gevulde lijst en bevestigingsdialoog via normale lokale klikken vastgelegd. De reviewkopieën worden uitsluitend via bridgeoperatie image afgeschermd geïmporteerd. De volledige captures en taalpagina’s zijn gegenereerde build-output en worden niet gecommit of vóór dashboardgoedkeuring publiek geüpload.

Alle nieuwe zichtbare teksten, meldingen, labels en galerijtitels zijn in de vier talen uitgewerkt. De gedeelde Duitse en Franse labels voor Te bestellen en In bestelling zijn verduidelijkt: Zu bestellen / Bestellt en À commander / En commande. Deze twee termen worden ook bij bestaande exacte labelvoorkomens consistent vertaald; overige vertalingen blijven gelijk. Het voorstel toont per taal de volledige uitleg over scope, handelingen en grenzen. Er is geen datumstap: geen nieuw nieuwsartikel en geen aanpassing aan bestaande artikeldatums.

## Feitelijke dekking en resterend werk

De actuele bron bevat 75 MODULES, de demo vijftig klantpagina’s en 108 pagina-/tabweergaven: 46 directe metadata-overeenkomsten en vier speciale routes (dashboard, eigen instellingen, incourant en overstock). De nieuwe bronmodules email-per-website, email-marketing-flows en orderbeheer-webshops zijn niet overgenomen in dit concept. Eigenaarsbeheer en gegevens van afzonderlijke webshops worden niet zonder afzonderlijke beoordeling als algemene klantdemo aangeboden.

De breedtecontrole betreft uitsluitend de huidige demo op vier talen en drie breedtes (1.296 combinaties). Dit is geen bewijs dat alle nieuwste appwijzigingen zijn overgenomen. De gerichte functionele vergelijking betreft de inkoop-leverancierkop, aparte lijst, aantallen en lokale bevestiging. Het bestaande forecastmodel en de overige pagina’s worden hiermee niet volledig gelijkgetrokken. Onder andere native inkoopperioden, prijs- en valuta-invoer, overige vracht-/ontvangstschermen, WMS-notities en backorders, artikelkaart/voorraad, klantcontacten, advertenties en verenigde adviezen, exploitatiemaanden, fulfilment, afrekeningen, PIM en Webshop Studio blijven afzonderlijke actualisatiepunten. De vorige retouraanvraagupdate blijft intact; andere retourtabbladen vallen buiten dit concept.

## Vrijgave en controle

Importeer de onveranderlijke candidate_commit en base_commit via Website editorial review bridge op app-main. Alleen de gebruiker mag in Marketing → Websiteconcepten goedkeuren. Geen publicatie of website-main-push vóór die concrete goedkeuring. Controleer vóór claim snapshot, planning, fingerprint, bronversie en redactiehistorie. Verwerk alleen de exact vrijgegeven kandidaat; inhoudelijke conflicten of aanvullingen vereisen een nieuw concept en nieuwe dashboardgoedkeuring.

Controles: native bronbrowsertest, scripts/test_purchase_planning.cjs, scripts/test_purchase_planning_browser.cjs (twaalf taal-/apparaatcombinaties), alle huidige demoweergaven, volledige taal-/capturebuild, galerijdekking, links, metadata, nieuwsregressie en sitemap. De gerichte test controleert lijstscheiding, herhaald toevoegen, wijzigen, verwijderen, leegmaken, documentvoorbeeld, annuleren/Escape, bevestigen, ongewijzigde voorraad, reset, lichtmodus en afwezigheid van externe schrijfacties.

Na dashboardgoedkeuring publiceren via Deploy static site to TransIP en wachten op de definitieve uitkomst. Controleer daarna alle vier live demo-edities, exacte gepubliceerde bronassets, de vertaalde beeldinhoud en alle zestig inkoopbeelden tegen dit voorstel. Alleen na geverifieerd succes complete met de vier echte demo-URL’s en workflow-URL. Bij een mislukte of onzekere uitkomst fail registreren en eerst read-only vaststellen wat al gepubliceerd is; geen blinde herpublicatie. Bewaar pas daarna de publicatiestatus, broncommit, goedkeuringsfingerprint en verificatie in de redactiehistorie.

## Gecontroleerde kandidaat

De native bronbrowsertest is geslaagd op zeven breedtes. De modeltest controleert aantallen, geldbedragen, verpakkingsgegevens en het onderdrukken van vrachtprijzen bij ontbrekend gewicht. De twaalf gerichte taal-/apparaatcombinaties zijn geslaagd, inclusief aparte lijst, idempotent toevoegen, wijzigen met focusbehoud, verwijderen, filters, tabelgetrouwe CSV-export, lokaal documentvoorbeeld, annuleren/Escape, bevestigen, ongewijzigde voorraad en reset. Er zijn geen externe schrijfacties uitgevoerd.

De brede rendercontrole omvat 1.296 bestaande pagina-/tab-/taal-/schermcombinaties. De volledige capturebuild bevat 1.104 werkelijk gerenderde opnamen; de gecontroleerde lokale taalcollectie bevat 870 beelden, inclusief de bestaande gepinde externe collecties. Alle zestig inkoopbeelden zijn ook gericht gecontroleerd. Na de twee terminologiecorrecties zijn de 280 eigen captures van zowel Duits als Frans opnieuw opgenomen, met nul Nederlandse tekstsignalen. De zestien uiteindelijke compacte reviewbeelden zijn privé via de bridge opgeslagen; hun inhoudshashes zijn gecontroleerd. Er is niets naar website-main of een websiteproductiedeployment gestuurd.

Taaldekking, gegenereerde beeldverwijzingen, gedeelde galerijen, bron-/beelddekking, metadata, sitemap en regressies van de bestaande demogegevens en prijsberekening zijn gecontroleerd. Afhankelijkheidsbestanden onder node_modules zijn geen websitepublicatie-input; de publieke linkcontrole sluit deze uit. Bestaande nieuwsbron, wachtrij, artikelen en publicatiedatums zijn behouden. Het concept blijft een gerichte inkoopcorrectie; de elders genoemde actualisatiepunten blijven open.
