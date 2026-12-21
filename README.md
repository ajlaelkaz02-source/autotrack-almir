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

- React
- TypeScript
- Tailwind CSS
- Vite
- Supabase
- Lovable
- GitHub

## Baza podataka

Za čuvanje podataka i autentikaciju korisnika korišten je Supabase.

Baza podataka sadrži tri glavne tabele:

- vehicles - podaci o vozilima
- expenses - podaci o troškovima
- mileage_logs - evidencija kilometraže

Pomoću Row Level Security (RLS) pravila pristup podacima ograničen je na njihovog vlasnika.

## Korištenje AI alata

Lovable je korišten za generisanje i razvoj aplikacije na osnovu pripremljenih promptova.

ChatGPT je korišten kao pomoć pri  pripremi promptova, rješavanju problema i sigurnosnih postavki.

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

## Link aplikacije

https://autotrack-almir.lovable.app

## Link GitHub repozitorija

https://github.com/ajlaelkaz02-source/autotrack-almir

## Zaključak

Izradom ovog projekta primijenjena su znanja o korištenju AI alata, razvoju React aplikacije, povezivanju sa bazom podataka, autentikaciji korisnika i testiranju funkcionalnosti.

Projekat predstavlja funkcionalnu prvu verziju proizvoda (MVP), koja se u budućnosti može dodatno unapređivati.

Projekat je izrađen u okviru kursa From Code to Career, 2026.
