# Nästa steg (läge 16 december 2026)

## Var vi står

- Version 1.0 skickades till App Review 11 december. Apple bad om mer information
  (riktlinje 2.1). Svaret är skickat (`docs/app-review-reply.md`). **Videon saknas
  fortfarande** och ska läggas till i samma tråd i App Store Connect.
- Videon måste spelas in i den riktiga appen från TestFlight, inte i webbläsaren
  eller via ett bokmärke på hemskärmen.
- Intern testning fungerade inte: inbjudningsmejlet kom aldrig fram, och testaren står
  kvar som "INVITED".
- Därför finns nu en extern TestFlight-grupp, **Publik**, med en publik länk.
  Bygge 1.0 (10) väntar på Apples betagranskning.

## Så ser du att betagranskningen är klar

- **Mejl:** Apple skickar ett mejl till din Apple-mejl när bygget är godkänt, och också
  om det skulle bli avslaget. Kolla skräpposten om inget dyker upp.
- **App Store Connect:** i gruppen "Publik" under Builds byter bygge 1.0 (10) status
  från "Waiting for Review" till "Ready to Test" eller "Testing". Den gula varningen om
  att testare inte kan gå med försvinner också.
- **Push-notis:** om du har appen App Store Connect på iPhonen och notiser påslagna får
  du besked där direkt.
- **Testa länken:** öppna https://testflight.apple.com/join/AwgPrS7g på iPhonen. Om du
  kan gå med och installera är det klart.

## Sedan

1. Installera appen via länken. Ikonen är det ljusa kortet med **Ñ hola**.
2. Spela in videon: starta inspelningen på hemskärmen, tryck på appikonen, välj en
   kategori, vänd ett kort, tryck Uttal, tryck Nästa på ett kort och Öva mer på ett
   annat, byt läge till Öva mer, tryck Byt riktning, stäng appen och öppna den igen.
   Slå på Stör ej först.
3. Låt Claude kolla videon.
4. Skicka den i App Review-tråden i App Store Connect:
   "Here is the screen recording requested in item 1."

Läget hos Apple kan läsas med flödet **App Store → status** (Actions), eller genom att
fråga Claude.
