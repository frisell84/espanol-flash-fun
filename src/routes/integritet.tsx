import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/integritet")({
  head: () => ({
    meta: [
      { title: "Integritetspolicy – Flashkort Spanska" },
      { name: "description", content: "Flashkort Spanska samlar inte in några personuppgifter." },
    ],
  }),
  component: Privacy,
});

function Privacy() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-5 py-10">
      <Link to="/" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
        ← Tillbaka till korten
      </Link>
      <h1 className="mt-6 text-5xl">Integritetspolicy</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Flashkort Spanska · senast uppdaterad 4 december 2026
      </p>

      <div className="mt-8 space-y-5 leading-relaxed text-foreground">
        <p>
          <strong>Kort sagt: appen samlar inte in några uppgifter om dig.</strong>
        </p>
        <p>
          Flashkort Spanska har inga konton, ingen inloggning, ingen reklam, ingen analys och inga
          spårningsverktyg. Alla ord och all logik finns i själva appen. Inget du gör i appen
          skickas till någon server.
        </p>
        <p>
          Uttalet görs av den inbyggda talsyntesen i din telefon eller webbläsare. Bakgrundsmusiken
          skapas direkt i appen. Inget av det kräver internet eller lämnar ut något om dig.
        </p>
        <p>
          Vilka ord du kan eller vill öva mer på, och dina inställningar, sparas bara lokalt på din
          egen enhet så att du kan fortsätta där du slutade. De lämnar aldrig enheten. Du kan
          nollställa dem i appen, och de försvinner helt om du tar bort appen.
        </p>
        <p>Om detta någon gång ändras uppdateras den här sidan innan ändringen görs.</p>
        <p>
          Frågor? Skriv till utvecklaren, Mikael Frisell, via kontaktuppgifterna på App Store-sidan.
        </p>
      </div>

      <h2 className="mt-12 text-3xl">Privacy policy (English)</h2>
      <p className="mt-4 leading-relaxed text-foreground">
        Flashkort Spanska collects no personal data. There are no accounts, ads, analytics or
        tracking. Everything runs on your device; pronunciation uses your device's built-in speech
        synthesis. Which words you know or want to practise is stored only on your device so you can
        pick up where you left off. Nothing you do in the app is sent anywhere.
      </p>
    </main>
  );
}
