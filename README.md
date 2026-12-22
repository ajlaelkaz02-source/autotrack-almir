# AutoTrack

**Autor:** Almir Fejzić

## Opis projekta

AutoTrack je web aplikacija namijenjena vlasnicima vozila za evidenciju održavanja, kilometraže, registracije i troškova vozila.

Cilj aplikacije je omogućiti korisnicima da na jednom mjestu jednostavno vode evidenciju o svojim vozilima i troškovima njihovog održavanja.

## Glavne funkcionalnosti

- Registracija i prijava korisnika
- Potvrda e-mail adrese
- Odjava korisnika
- Dodavanje i upravljanje vozilima
- Evidencija kilometraže
- Evidencija servisa i troškova
- Prikaz detalja pojedinačnog vozila
- Prikaz statistike troškova
- Praćenje isteka registracije
- Bosanski i engleski jezik
- Demo način rada bez registracije
- Prilagođen prikaz za računare i mobilne uređaje

## Korištene tehnologije

- React 19
- TypeScript
- Tailwind CSS 4
- Vite
- Supabase
- TanStack Router
- Radix UI
- Recharts
- Lovable
- Git i GitHub

## Izgled aplikacije

### Početna stranica

![AutoTrack početna stranica](./autotrack-preview.png)

### Pregled vozila i troškova

![AutoTrack dashboard](./autotrack-dashboard.png)

Prikazane slike sadrže demo podatke aplikacije.

## Instalacija i pokretanje projekta

Za lokalno pokretanje potrebno je imati instalirane Git, Node.js i Bun.

Preuzimanje projekta:

```bash
git clone https://github.com/almir-fejzic/autotrack-almir.git
cd autotrack-almir
```

Instalacija zavisnosti:

```bash
bun install
```

Pokretanje aplikacije:

```bash
bun run dev
```

Izgradnja produkcijske verzije:

```bash
bun run build
```

Za korištenje autentikacije i baze podataka potrebno je imati odgovarajuću Supabase konfiguraciju.

## Struktura projekta

```text
autotrack-almir/
├── public/
├── src/
├── supabase/
├── README.md
├── package.json
├── vite.config.ts
├── autotrack-preview.png
└── autotrack-dashboard.png
```

- public/ - javni resursi aplikacije
- src/ - izvorni kod aplikacije
- supabase/ - konfiguracija i migracije baze podataka
- README.md - dokumentacija projekta
- package.json - zavisnosti i komande projekta
- vite.config.ts - konfiguracija Vite alata

## Baza podataka

Za čuvanje podataka i autentikaciju korisnika korišten je Supabase.

Baza podataka sadrži tri glavne tabele:

- vehicles - podaci o vozilima
- expenses - podaci o troškovima
- mileage_logs - evidencija kilometraže

Pomoću Row Level Security (RLS) pravila pristup podacima ograničen je na njihovog vlasnika.

## Korištenje AI alata

Lovable je korišten za generisanje i razvoj aplikacije na osnovu pripremljenih promptova.

ChatGPT je korišten kao pomoć pri pripremi promptova, rješavanju problema i sigurnosnih postavki.

## Testiranje aplikacije

Tokom izrade aplikacije ručno su testirane sljedeće funkcionalnosti:

- Registracija korisnika
- Prijava i odjava korisnika
- Dodavanje vozila
- Unos troškova i kilometraže
- Čuvanje i prikaz podataka iz baze
- Prikaz detalja vozila
- Čuvanje podataka nakon ponovne prijave
- Odvojenost podataka različitih korisnika

## Buduća unapređenja

- Automatski podsjetnici za servis i registraciju
- Izvoz evidencije troškova u PDF dokument
- Naprednije filtriranje troškova
- Dodavanje fotografija vozila
- Tamni način prikaza (Dark Mode)

## Link aplikacije

[Otvori AutoTrack aplikaciju](https://autotrack-almir.lovable.app)

## Link GitHub repozitorija

[AutoTrack GitHub Repository](https://github.com/almir-fejzic/autotrack-almir)

## Zaključak

Izradom ovog projekta primijenjena su znanja o korištenju AI alata, razvoju React aplikacije, povezivanju sa bazom podataka, autentikaciji korisnika i testiranju funkcionalnosti.

Projekat predstavlja funkcionalnu prvu verziju proizvoda (MVP), koja se u budućnosti može dodatno unapređivati.
## Dodatna dokumentacija

Na osnovu povratnih informacija profesora, dokumentacija projekta dopunjena je detaljnim opisom prompta i dokazima rada aplikacije i baze podataka.

### Prompt za razvoj aplikacije

[Detaljna dokumentacija Lovable prompta](./PROMPT.md)

### Supabase baza podataka

#### Tabela vehicles

![Supabase vehicles](./supabase-vehicles.png)

#### Tabela expenses

![Supabase expenses](./supabase-expenses.png)

#### Tabela mileage_logs

![Supabase mileage logs](./supabase-mileage-logs.png)

### Izgled aplikacije nakon prijave korisnika

![AutoTrack authenticated dashboard](./autotrack-logged-in.png)

Screenshotovi prikazuju unesene podatke u Supabase bazi i prikaz aplikacije nakon prijave korisnika.

Radi zaštite privatnosti, e-mail adresa, registarske oznake i identifikatori zapisa su prekriveni.

Projekat je izrađen u okviru kursa From Code to Career, 2026.
