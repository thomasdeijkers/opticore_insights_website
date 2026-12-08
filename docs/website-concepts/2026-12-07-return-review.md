# Retouraanvragen: klantbericht en aparte wachtlijst

Dit concept voegt een gericht praktijkvoorbeeld toe aan de fictieve publieke demo: Retouren → Retouraanvragen. Aanvraagkaarten, interne notitie, klanttoelichting, kostenkeuze, afzonderlijke beslissingen en de tabbladen Te beoordelen / Wacht op antwoord volgen de gepubliceerde retourmodule. Het nieuwe praktijkartikel bevat twee gedeelde responsive galerijen met vier scènes, in Nederlands, Engels, Duits en Frans.

## Gepubliceerde bron en vergelijking

Bron: opticore-intern@044112e75be9069208bfc538dfbc4fa388b40020, geslaagde Deploy VPS-run 47719330241. De relevante ontwikkelingen zijn ffc369632189843429d71a62c7526bb977f3827f (klant mailen zonder beslissing), aab7e30fc78db25cc0e6b2ec71dd20be1d2a4f15 (aparte wachtlijst) en c3cf3f68 (tellers en producttitelweergave).

De referenties zijn apps/operations_dashboard/return_portal.py, return_notifications.py, static/return_portal_staff.js en static/return_portal_staff.css. De native browsertest tests/return_intake_cards_ui.cjs is op de gepinde bron uitgevoerd met mockgegevens en onderschepte API-acties, op 320, 393, 768 en 1024 pixels. Er zijn geen productiegegevens of echte retouracties benaderd. De kaart- en formulierstijl is overgenomen in assets/css/demo-return-review-reference.css met lokale aanvullingen voor de bestaande demo, logo's, lichtmodus en formulierbreedte.

Alle vijftig bestaande demopagina's zijn vergeleken met de metadata van de gepubliceerde app. Er zijn 46 directe MODULES-verwijzingen en vier bijzondere routes: dashboard, eigen instellingen, incourante voorraad en overstock. De rendercontrole omvat 108 pagina-/tabweergaven, in vier talen op 390, 834 en 1440 pixels. Dit bewijst de weergavedekking van de bestaande demo, niet volledige functionele gelijkheid met alle nieuwste appwijzigingen.

## Lokale werking en grenzen

Alle aanvragen, orders, producten, e-mailadressen en berichten zijn fictief. Contactadressen eindigen op example.test. De aanvraagstatus staat los van de bestaande ontvangst- en voorraadstatus. Klant mailen bewaart alleen de klanttoelichting en verplaatst de aanvraag naar Wacht op antwoord. Een interne notitie wordt daarbij niet meegestuurd. De tabtellers volgen dezelfde lokale gegevens. Eerdere voorbeeldberichten blijven bij de aanvraag beschikbaar.

Goedkeuren, afwijzen en annuleren zijn aparte simulaties. Goedkeuren vereist een kostenkeuze en zet een voorbeeldretour klaar bij Verwerken; het boekt nog geen fysieke ontvangst of terugbetaling. De bestaande ontvangstsimulatie blijft apart. Er worden geen e-mails, vervoerderslabels, betalingen of externe transacties uitgevoerd. Herhaalde beslissingen voegen geen dubbele retouren toe. Reset herstelt de vaste fictieve beginstatus.

Deze kandidaat actualiseert de aanvraagbeoordeling en de aparte antwoordwachtrij. Het publieke klantportaal, PDF-documenten, automatische labelboeking, vervoerdersherstel, financiële afhandeling en de overige retourtabbladen worden hiermee niet volledig gelijkgetrokken. WMS/backorders, inkoop en vracht, artikelkaart/voorraad, klantcontacten, advertenties, website-vindbaarheid, fulfilment en afrekeningen blijven afzonderlijke actualisatiepunten. De nieuwe eigenaarfuncties voor webshopbeheer en website-assistenten vallen buiten deze publieke klantdemo.

## Beelden en vertalingen

De scènes zijn aanvragen, beoordeling, klantbericht en wachten. Alle beelden worden werkelijk gerenderd via scripts/capture_localized_screenshots.cjs en het bestaande captureplan. Iedere taal heeft eigen telefoon-, tablet- en desktopbeelden. Voor dashboardreview worden aparte JPEG-captures op 1100 × 760 pixels gemaakt; alleen deze compacte reviewkopieën worden privé via de bridgeoperatie image geïmporteerd. De volledige publicatiebeelden blijven build-output en worden niet gecommit of vóór goedkeuring publiek geüpload.

Artikeltekst, metadata, routes, formulieren, validatiemeldingen, toegankelijke labels, galerijteksten en schermafbeeldingen zijn uitgewerkt in alle vier talen. Het artikel presenteert een reeds opgeleverde werkwijze als praktische uitleg, met de bestaande nieuwsopmaak en het OptiCore-logo. Retourverwerking blijft als maatwerk aangeduid.

## Expliciet te beoordelen datumstap

De conceptdatum van webapp-retouraanvraag-klantbericht-wachtrij is 7 december 2026. Na claim van de exacte dashboardgoedkeuring mag scripts/finalize_approved_news_date.py uitsluitend voor dit nieuwe artikel de werkelijke publicatietijd met tijdzone invullen. Alleen published_at, modified_at en de bijbehorende datumvertaling mogen veranderen. Bestaande artikeldatums, URL's en alle overige kandidaatinhoud blijven gelijk. Deze metadata-only stap staat ook expliciet in het zichtbare voorstel.

## Uitvoering na goedkeuring

Controleer de actuele snapshot, datum, fingerprint, candidate_commit, base_commit en redactiehistorie. Claim uitsluitend het exacte voorstel in het toegestane nachtvenster. Verwerk alleen de goedgekeurde kandidaat plus de hierboven beschreven datumstap. Bij inhoudelijke conflicten of aanvullende wijzigingen is een nieuw concept met nieuwe dashboardgoedkeuring vereist.

Voer de bron-, taal-, nieuws-, dekkings- en capturecontroles uit. Relevante regressies: scripts/test_return_review.cjs, scripts/test_return_review_browser.cjs en scripts/audit_demo_screens_browser.cjs. Controleer het artikel en de twee galerijen in alle talen en apparaatformaten. Publiceer via Deploy static site to TransIP; controleer de definitieve workflowuitkomst, live teksten, datums, demo-assets, beelden, feeds en sitemap. Markeer pas daarna complete via de bridge en zet de bijbehorende wachtrijstatus op gepubliceerd, met echte URL's, broncommit, publicatiecommit en workflowbewijs. Houd het weekmaximum aan. Bij onzekere uitkomst eerst fail en vervolgens read-only vaststellen wat al gepubliceerd is; geen blinde herpublicatie.

## Gecontroleerde kandidaat

De modeltest, native bronbrowsertest en twaalf gerichte demo-browsercombinaties zijn geslaagd. Interne notities blijven gescheiden van klantberichten, tellers en wachtrij veranderen samen, verplichte toelichting en kostenkeuze worden gecontroleerd, en goedkeuren boekt geen ontvangst, dubbele retour of omzetwijziging. Ook lichtmodus, toetsenbordtabs, formulierfouten en behouden interne notities na een beslissing zijn gecontroleerd.

De breedtecontrole omvat 1.296 pagina-/tab-/taal-/schermcombinaties. Artikel, nieuwslogo, tekstbreedte, twee galerijen met vier scènes, juiste taalbeelden, vergroten en Escape zijn gecontroleerd op twaalf combinaties. Bestaande artikelinhoud en publicatiedatums zijn ongewijzigd. De datumhelpertest is geslaagd.

De volledige capturebuild bevat 1.092 werkelijk gerenderde beelden, waarvan 861 gelokaliseerde beelden. De 48 beelden van dit onderwerp zijn na de visuele correctie opnieuw vastgelegd. De Nederlandse tekstsignalen in beide capturecontroles kwamen uitsluitend uit Nederlandse beelden. De bron-/beelddekking, taalbuild, i18n-regressie, galerijen, links, metadata en sitemap zijn gecontroleerd: 92 pagina’s per taal en 304 indexeerbare publieke pagina’s. Zestien werkelijk gerenderde compacte reviewbeelden zijn privé via de bridge opgeslagen. Er is geen websiteproductiepush of deployment uitgevoerd.
