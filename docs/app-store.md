# Flashkort Spanska på App Store

Webbappen packas in i en riktig iOS-app med [Capacitor](https://capacitorjs.com).
Appen kör helt på telefonen (ingen server, fungerar offline).

## Det som redan är gjort i koden

- `capacitor.config.ts` och Xcode-projektet i `ios/`
- `npm run build:app` bygger en statisk version och kopierar in den i `ios/`
  (vanliga `npm run build` för Lovable är oförändrad)
- Typsnitten ligger i appen (inga anrop till Google Fonts)
- Ikon (1024×1024) och startskärm
- Endast iPhone (då behövs inga iPad-skärmdumpar), svenska som språk
- `ITSAppUsesNonExemptEncryption = false` (slipper exportfrågan vid varje uppladdning)
- Integritetspolicy på `/integritet`
- GitHub-flöde som bygger och laddar upp till TestFlight utan egen Mac:
  `.github/workflows/ios-testflight.yml`

## Steg 1: Registrera appen hos Apple

1. developer.apple.com → Certificates, IDs & Profiles → Identifiers → **+** → App IDs → App.
   Bundle ID (explicit): `se.frisell.flashkortspanska`
   (Vill du ha ett annat ändrar du det i `capacitor.config.ts` och i
   `ios/App/App.xcodeproj/project.pbxproj`, `PRODUCT_BUNDLE_IDENTIFIER`.)
2. appstoreconnect.apple.com → Appar → **+** → Ny app.
   Plattform iOS, namn **Flashkort Spanska**, primärt språk svenska, samma Bundle ID,
   SKU t.ex. `flashkort-spanska`.

## Steg 2a: Bygga med GitHub (utan Mac)

1. App Store Connect → Användare och åtkomst → Integrationer → App Store Connect API →
   skapa en nyckel med rollen **App Manager**. Ladda ner `.p8`-filen (går bara en gång).
   Notera *Key ID* och *Issuer ID*.
2. Ditt *Team ID* finns på developer.apple.com → Membership details.
3. GitHub → repot → Settings → Secrets and variables → Actions → New repository secret:
   - `APPLE_TEAM_ID`
   - `ASC_KEY_ID`
   - `ASC_ISSUER_ID`
   - `ASC_KEY_P8`: öppna `.p8`-filen i en textredigerare och klistra in all text
     (från `-----BEGIN PRIVATE KEY-----` till `-----END PRIVATE KEY-----`)
4. Actions → **iOS → TestFlight** → Run workflow. Efter ca 10–20 min finns bygget i
   App Store Connect under TestFlight (Apple behandlar det en stund till).

## Steg 2b: Bygga på en egen Mac (alternativ)

```sh
npm install
npm run build:app
npx cap open ios
```

I Xcode: välj ditt team under Signing & Capabilities, välj "Any iOS Device",
Product → Archive → Distribute App → App Store Connect.

## Steg 3: Testa på din telefon

Installera appen **TestFlight** på iPhonen. I App Store Connect → TestFlight →
Intern testning, lägg till dig själv. Kolla särskilt att uttalet låter bra
(rösterna kommer från telefonen: Inställningar → Hjälpmedel → Uppläst innehåll → Röster
kan ladda ner bättre spanska och svenska röster).

## Steg 4: Fyll i App Store-sidan

Förslag på texter (ändra fritt så att de låter som du):

**Namn:** Flashkort Spanska
**Underrubrik (max 30 tecken):** 586 spanska ord för nybörjare
**Kategori:** Utbildning (sekundär: Referens)
**Pris:** Gratis (eller vad du vill)
**Åldersgräns:** 4+ (svara Nej på alla frågor)
**Nyckelord (max 100 tecken):**
`spanska,glosor,ordförråd,språk,lära,nybörjare,A1,uttal,flashcards,plugga,resa,español`

**Beskrivning:**

> Lär dig de vanligaste spanska orden med vackra flashkort.
>
> 586 ord på nivå A1, ordnade i 12 kategorier: fraser och vardag, familj, mat och dryck,
> djur och natur, kropp och hälsa, hem, kläder och färger, tid och tal, verb, adjektiv,
> stad och resa samt skola och arbete.
>
> • Vänd kortet för att se översättningen
> • Öva åt båda hållen: spanska → svenska eller svenska → spanska
> • Lyssna på uttalet, på spanska och svenska
> • Markera ord du vill öva mer på – framstegen sparas på telefonen
> • Öva bara på orden du inte kan än
> • Lugn bakgrundsmusik om du vill
>
> Inga konton, ingen reklam, ingen spårning. Fungerar offline.

**Vad är nytt (version 1.0):** Första versionen.

**URL för integritetspolicy:** din Lovable-adress + `/integritet`
(t.ex. `https://<ditt-projekt>.lovable.app/integritet`). Publicera i Lovable först.
**Support-URL:** samma adress som appen (Apple kräver en sida, inte bara e-post).

**Appintegritet (App Privacy):** "Data Not Collected" / Samlar inte in data.

**Skärmdumpar:** krävs för 6,9" iPhone (1320×2868 eller 1290×2796). Ta dem i
TestFlight-appen på en stor iPhone, eller fråga Claude att ta dem i en emulerad iPhone.

## Steg 5: Skicka in

Under versionen, välj bygget från TestFlight, svara på frågorna och tryck
**Lägg till för granskning**. Granskningen tar oftast 1–3 dagar.

## Risk att känna till

Apple avvisar ibland appar som "bara är en webbsida" (riktlinje 4.2, minimal
funktionalitet). Den här appen fungerar offline och har uttal och ljud, vilket hjälper.
Framstegen sparas nu mellan gångerna (vilka ord du kan, vilka du vill öva mer på),
med lägena "Inte klara" och "Öva mer". Det som skulle stärka appen ytterligare är en
daglig påminnelse. Blir den avvisad: svara granskaren, lägg till det och skicka igen.
Det är vanligt och inte farligt.
