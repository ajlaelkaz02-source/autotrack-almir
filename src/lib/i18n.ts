import { useCallback, useSyncExternalStore } from "react";
import type { Category, Fuel } from "./garage";

export type Lang = "bs" | "en";

const en = {
  "nav.dashboard": "Overview",
  "nav.vehicles": "Vehicles",
  "nav.expenses": "Expenses",
  "nav.signIn": "Sign in",
  "nav.signOut": "Sign out",
  "nav.account": "Signed in as {email}",
  "nav.language": "Language",

  "home.kicker": "Vehicle maintenance log · Bosnia and Herzegovina",
  "home.title": "Every service, kilometre and mark spent on your car — in one logbook.",
  "home.lead":
    "AutoTrack keeps your vehicles, service history, mileage and maintenance costs together, so you know what was done, when, and what it cost.",
  "home.open": "Open the app",
  "home.f1.title": "Your vehicles",
  "home.f1.text": "Plates, fuel type and registration dates for every car you own.",
  "home.f2.title": "Service history",
  "home.f2.text": "Services, repairs, tyres and paperwork with date, mileage and workshop.",
  "home.f3.title": "Costs in KM",
  "home.f3.text": "See what each car costs per month and per category.",
  "home.sample": "Example",
  "home.footer": "AutoTrack is a student portfolio project.",

  "login.title": "Sign in to AutoTrack",
  "login.lead": "Free account for vehicle owners.",
  "login.email": "Email",
  "login.password": "Password",
  "login.submit": "Sign in",
  "login.register": "Create a free account",
  "login.registerTitle": "Create your AutoTrack account",
  "login.registerSubmit": "Create account",
  "login.haveAccount": "I already have an account",
  "login.passwordHint": "At least {min} characters.",
  "login.checkTitle": "Confirm your email",
  "login.checkText":
    "We sent a confirmation link to {email}. Open it to finish creating your account, then sign in here.",
  "login.resend": "Send the link again",
  "login.resent": "Confirmation link sent again",
  "login.welcome": "You're signed in",
  "login.signedOut": "You're signed out",
  "login.guestNote":
    "Without an account you use the demo. It is saved in this browser only and is never copied into an account.",
  "login.continue": "Continue to the app without signing in",

  "dash.title": "Overview",
  "dash.vehicles": "Vehicles",
  "dash.spentYear": "Spent in {year}",
  "dash.spentAll": "Spent in total",
  "dash.records": "Entries",
  "dash.reminders": "Registration",
  "dash.noReminders": "Add a registration date to a vehicle to see reminders here.",
  "dash.monthly": "Costs by month, {year}",
  "dash.recent": "Latest entries",
  "dash.seeAll": "See all",
  "dash.exampleTitle": "You're looking at example data",
  "dash.exampleText": "These vehicles and costs are made up so you can try AutoTrack.",
  "dash.startEmpty": "Start with an empty garage",
  "dash.loadExamples": "Load example data",
  "dash.localNote": "Saved in this browser only — not yet tied to an account.",

  "reg.expired": "Expired {days} days ago",
  "reg.today": "Expires today",
  "reg.inDays": "Expires in {days} days",
  "reg.until": "Valid until {date}",
  "reg.none": "No registration date",

  "veh.title": "Vehicles",
  "veh.add": "Add vehicle",
  "veh.empty": "No vehicles yet. Add your first one to start the logbook.",
  "veh.make": "Make",
  "veh.model": "Model",
  "veh.year": "Year",
  "veh.plate": "Licence plate",
  "veh.fuel": "Fuel",
  "veh.mileage": "Current mileage (km)",
  "veh.registration": "Registration valid until",
  "veh.mileageNow": "Mileage",
  "veh.spent": "Spent",
  "veh.lastService": "Last entry",
  "veh.open": "Open",
  "veh.delete": "Delete vehicle",
  "veh.deleteTitle": "Delete {name}?",
  "veh.deleteText": "Its service history and mileage log are deleted with it. This can't be undone.",
  "veh.notFound": "This vehicle doesn't exist in your garage.",
  "veh.back": "All vehicles",
  "veh.saved": "Vehicle added",
  "veh.deleted": "Vehicle deleted",

  "rec.title": "Service history",
  "rec.add": "Add entry",
  "rec.empty": "No entries yet.",
  "rec.vehicle": "Vehicle",
  "rec.date": "Date",
  "rec.category": "Category",
  "rec.description": "What was done",
  "rec.mileage": "Mileage (km), optional",
  "rec.cost": "Cost (KM)",
  "rec.workshop": "Workshop, optional",
  "rec.saved": "Entry saved",
  "rec.deleted": "Entry deleted",
  "rec.delete": "Delete entry",

  "mil.title": "Mileage log",
  "mil.add": "Log mileage",
  "mil.km": "Odometer (km)",
  "mil.empty": "No readings yet.",
  "mil.saved": "Mileage saved",
  "mil.start": "When added",
  "mil.delete": "Delete reading",

  "exp.title": "Expenses",
  "exp.allVehicles": "All vehicles",
  "exp.allCategories": "All categories",
  "exp.total": "Total",
  "exp.byCategory": "By category",
  "exp.empty": "No expenses match this filter.",

  "common.save": "Save",
  "common.cancel": "Cancel",
  "common.delete": "Delete",
  "common.none": "—",
  "err.required": "Please fill in every required field.",
  "err.number": "Please enter valid numbers.",
  "err.year": "Please enter a valid year.",
  "err.email": "Enter a valid email address.",
  "err.passwordRequired": "Enter your password.",
  "err.passwordShort": "The password must have at least {min} characters.",
  "err.credentials": "Wrong email or password.",
  "err.notConfirmed": "Confirm your email first — open the link we sent you.",
  "err.emailTaken": "An account with this email already exists. Sign in instead.",
  "err.weakPassword": "Choose a stronger password.",
  "err.rateLimit": "Too many attempts. Wait a little and try again.",
  "err.network": "No connection to the server. Check your internet and try again.",
  "err.signupOff": "Registration is turned off at the moment.",
  "err.auth": "Something went wrong. Please try again.",
  "err.save": "Saving failed. Please try again.",
  "err.delete": "Deleting failed. Please try again.",
  "err.load": "Your garage couldn't be loaded.",
  "common.retry": "Try again",

  "cat.service": "Regular service",
  "cat.repair": "Repair",
  "cat.tires": "Tyres",
  "cat.registration": "Registration",
  "cat.insurance": "Insurance",
  "cat.fuel": "Fuel",
  "cat.other": "Other",

  "fuel.petrol": "Petrol",
  "fuel.diesel": "Diesel",
  "fuel.lpg": "LPG",
  "fuel.hybrid": "Hybrid",
  "fuel.electric": "Electric",
} as const;

export type TKey = keyof typeof en;

const bs: Record<TKey, string> = {
  "nav.dashboard": "Pregled",
  "nav.vehicles": "Vozila",
  "nav.expenses": "Troškovi",
  "nav.signIn": "Prijava",
  "nav.signOut": "Odjava",
  "nav.account": "Prijavljeni ste kao {email}",
  "nav.language": "Jezik",

  "home.kicker": "Evidencija održavanja vozila · Bosna i Hercegovina",
  "home.title": "Svaki servis, kilometar i marka potrošena na auto — u jednoj knjižici.",
  "home.lead":
    "AutoTrack čuva vaša vozila, historiju servisa, kilometražu i troškove održavanja na jednom mjestu, da znate šta je urađeno, kada i koliko je koštalo.",
  "home.open": "Otvori aplikaciju",
  "home.f1.title": "Vaša vozila",
  "home.f1.text": "Tablice, vrsta goriva i datumi registracije za svako vozilo.",
  "home.f2.title": "Historija servisa",
  "home.f2.text": "Servisi, popravke, gume i papiri s datumom, kilometražom i servisom.",
  "home.f3.title": "Troškovi u KM",
  "home.f3.text": "Pogledajte koliko svako vozilo košta po mjesecu i po kategoriji.",
  "home.sample": "Primjer",
  "home.footer": "AutoTrack je studentski portfolio projekat.",

  "login.title": "Prijava na AutoTrack",
  "login.lead": "Besplatan račun za vlasnike vozila.",
  "login.email": "E-mail",
  "login.password": "Lozinka",
  "login.submit": "Prijavi se",
  "login.register": "Napravi besplatan račun",
  "login.registerTitle": "Napravite AutoTrack račun",
  "login.registerSubmit": "Napravi račun",
  "login.haveAccount": "Već imam račun",
  "login.passwordHint": "Najmanje {min} znakova.",
  "login.checkTitle": "Potvrdite e-mail",
  "login.checkText":
    "Poslali smo link za potvrdu na {email}. Otvorite ga da završite registraciju, a zatim se prijavite ovdje.",
  "login.resend": "Pošalji link ponovo",
  "login.resent": "Link za potvrdu je ponovo poslan",
  "login.welcome": "Prijavljeni ste",
  "login.signedOut": "Odjavljeni ste",
  "login.guestNote":
    "Bez računa koristite demo. Čuva se samo u ovom pregledniku i nikada se ne kopira u račun.",
  "login.continue": "Nastavi u aplikaciju bez prijave",

  "dash.title": "Pregled",
  "dash.vehicles": "Vozila",
  "dash.spentYear": "Potrošeno u {year}.",
  "dash.spentAll": "Potrošeno ukupno",
  "dash.records": "Unosi",
  "dash.reminders": "Registracija",
  "dash.noReminders": "Dodajte datum registracije vozilu da biste ovdje vidjeli podsjetnike.",
  "dash.monthly": "Troškovi po mjesecima, {year}.",
  "dash.recent": "Posljednji unosi",
  "dash.seeAll": "Prikaži sve",
  "dash.exampleTitle": "Gledate primjer podataka",
  "dash.exampleText": "Ova vozila i troškovi su izmišljeni da biste mogli isprobati AutoTrack.",
  "dash.startEmpty": "Počni s praznom garažom",
  "dash.loadExamples": "Učitaj primjer podataka",
  "dash.localNote": "Sačuvano samo u ovom pregledniku — još nije vezano za račun.",

  "reg.expired": "Istekla prije {days} dana",
  "reg.today": "Ističe danas",
  "reg.inDays": "Ističe za {days} dana",
  "reg.until": "Važi do {date}",
  "reg.none": "Nema datuma registracije",

  "veh.title": "Vozila",
  "veh.add": "Dodaj vozilo",
  "veh.empty": "Još nema vozila. Dodajte prvo da započnete evidenciju.",
  "veh.make": "Marka",
  "veh.model": "Model",
  "veh.year": "Godište",
  "veh.plate": "Registarske tablice",
  "veh.fuel": "Gorivo",
  "veh.mileage": "Trenutna kilometraža (km)",
  "veh.registration": "Registracija važi do",
  "veh.mileageNow": "Kilometraža",
  "veh.spent": "Potrošeno",
  "veh.lastService": "Posljednji unos",
  "veh.open": "Otvori",
  "veh.delete": "Obriši vozilo",
  "veh.deleteTitle": "Obrisati {name}?",
  "veh.deleteText": "Briše se i njegova historija servisa i evidencija kilometraže. Ovo se ne može poništiti.",
  "veh.notFound": "Ovo vozilo ne postoji u vašoj garaži.",
  "veh.back": "Sva vozila",
  "veh.saved": "Vozilo dodano",
  "veh.deleted": "Vozilo obrisano",

  "rec.title": "Historija servisa",
  "rec.add": "Dodaj unos",
  "rec.empty": "Još nema unosa.",
  "rec.vehicle": "Vozilo",
  "rec.date": "Datum",
  "rec.category": "Kategorija",
  "rec.description": "Šta je urađeno",
  "rec.mileage": "Kilometraža (km), nije obavezno",
  "rec.cost": "Cijena (KM)",
  "rec.workshop": "Servis, nije obavezno",
  "rec.saved": "Unos sačuvan",
  "rec.deleted": "Unos obrisan",
  "rec.delete": "Obriši unos",

  "mil.title": "Evidencija kilometraže",
  "mil.add": "Upiši kilometražu",
  "mil.km": "Stanje brojača (km)",
  "mil.empty": "Još nema očitanja.",
  "mil.saved": "Kilometraža sačuvana",
  "mil.start": "Pri dodavanju",
  "mil.delete": "Obriši očitanje",

  "exp.title": "Troškovi",
  "exp.allVehicles": "Sva vozila",
  "exp.allCategories": "Sve kategorije",
  "exp.total": "Ukupno",
  "exp.byCategory": "Po kategorijama",
  "exp.empty": "Nema troškova za ovaj filter.",

  "common.save": "Sačuvaj",
  "common.cancel": "Odustani",
  "common.delete": "Obriši",
  "common.none": "—",
  "err.required": "Popunite sva obavezna polja.",
  "err.number": "Unesite ispravne brojeve.",
  "err.year": "Unesite ispravno godište.",
  "err.email": "Unesite ispravnu e-mail adresu.",
  "err.passwordRequired": "Unesite lozinku.",
  "err.passwordShort": "Lozinka mora imati najmanje {min} znakova.",
  "err.credentials": "Pogrešan e-mail ili lozinka.",
  "err.notConfirmed": "Prvo potvrdite e-mail — otvorite link koji smo vam poslali.",
  "err.emailTaken": "Račun s ovim e-mailom već postoji. Prijavite se.",
  "err.weakPassword": "Odaberite jaču lozinku.",
  "err.rateLimit": "Previše pokušaja. Sačekajte malo i pokušajte ponovo.",
  "err.network": "Nema veze sa serverom. Provjerite internet i pokušajte ponovo.",
  "err.signupOff": "Registracija je trenutno isključena.",
  "err.auth": "Nešto nije u redu. Pokušajte ponovo.",
  "err.save": "Čuvanje nije uspjelo. Pokušajte ponovo.",
  "err.delete": "Brisanje nije uspjelo. Pokušajte ponovo.",
  "err.load": "Vaša garaža se nije mogla učitati.",
  "common.retry": "Pokušaj ponovo",

  "cat.service": "Redovni servis",
  "cat.repair": "Popravka",
  "cat.tires": "Gume",
  "cat.registration": "Registracija",
  "cat.insurance": "Osiguranje",
  "cat.fuel": "Gorivo",
  "cat.other": "Ostalo",

  "fuel.petrol": "Benzin",
  "fuel.diesel": "Dizel",
  "fuel.lpg": "Plin (LPG)",
  "fuel.hybrid": "Hibrid",
  "fuel.electric": "Električni",
};

const dict: Record<Lang, Record<TKey, string>> = { en, bs };

export const categoryKey = (c: Category): TKey => `cat.${c}` as const;
export const fuelKey = (f: Fuel): TKey => `fuel.${f}` as const;

const KEY = "autotrack.lang";
const listeners = new Set<() => void>();
let current: Lang = "bs";
let loaded = false;

function read(): Lang {
  if (!loaded) {
    loaded = true;
    try {
      const saved = window.localStorage.getItem(KEY);
      if (saved === "en" || saved === "bs") current = saved;
    } catch {
      // Storage blocked: stay on the default language.
    }
  }
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setLang(lang: Lang) {
  current = lang;
  loaded = true;
  try {
    window.localStorage.setItem(KEY, lang);
  } catch {
    // Storage blocked: the choice lasts for this visit.
  }
  document.documentElement.lang = lang;
  listeners.forEach((l) => l());
}

export function translate(lang: Lang, key: TKey, vars?: Record<string, string | number>): string {
  let text: string = dict[lang][key];
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }
  return text;
}

export function useI18n() {
  const lang = useSyncExternalStore(subscribe, read, (): Lang => "bs");
  const t = useCallback(
    (key: TKey, vars?: Record<string, string | number>) => translate(lang, key, vars),
    [lang],
  );
  return { lang, setLang, t };
}
