# AutoTrack - Lovable Prompt

**Autor:** Almir Fejzić

## Napomena

Razvoj aplikacije započet je razgovorom sa Lovable AI alatom,
kroz početna pitanja i odgovore o namjeni aplikacije,
korisnicima i funkcionalnostima.

U nastavku je prikazan objedinjeni prompt, naknadno sastavljen
na osnovu originalnih zahtjeva, razgovora sa Lovable alatom
i funkcionalnosti razvijene aplikacije.

## Detailed Project Prompt

### Project Name

AutoTrack

### Project Goal

Build a bilingual vehicle maintenance management web
application for vehicle owners in Bosnia and Herzegovina.

The application should help users manage their vehicles,
track service history, record mileage, monitor registration
expiration dates and keep track of maintenance expenses
in one place.

### Target Users

- Individual vehicle owners
- Users who own one or multiple vehicles
- Users who want to organize vehicle maintenance records
- Visitors who want to explore the application in demo mode

Registered users should have the same user role.
Each registered user should be able to access and manage
only their own vehicles and related records.

### Main Pages

1. Landing Page
   - Application name and logo
   - Short description of the application
   - Overview of its main benefits
   - Buttons for opening the application and signing in

2. Dashboard
   - Number of vehicles
   - Total maintenance expenses
   - Expenses for the current year
   - Monthly expense chart
   - Recent maintenance records
   - Vehicle registration status

3. Vehicles Page
   - List of vehicles
   - Add, edit and manage vehicles
   - View individual vehicle details

4. Vehicle Details Page
   - Vehicle information
   - Current mileage
   - Registration expiration date
   - Service history
   - Maintenance expenses
   - Mileage records

5. Expenses Page
   - List of maintenance expenses
   - Add new expense records
   - Filter expenses by vehicle and category
   - Display total expenses in convertible marks (KM)

6. Authentication Pages
   - User registration
   - Email confirmation
   - User login
   - User logout

### Main Functionalities

- User authentication
- Vehicle management
- Mileage tracking
- Maintenance and service history
- Expense management
- Expense statistics and visualization
- Registration expiration tracking
- Data persistence
- Demo mode without registration
- Bosnian and English language support
- Responsive design for desktop and mobile devices

### Database Requirements

Use Supabase for user authentication and database storage.

Create three main database tables:

1. vehicles
   - Unique vehicle ID
   - User ID
   - Vehicle make and model
   - Vehicle registration information
   - Current mileage
   - Registration expiration date

2. expenses
   - Unique expense ID
   - Related vehicle
   - Expense category
   - Expense description
   - Expense amount
   - Expense date

3. mileage_logs
   - Unique record ID
   - Related vehicle
   - Recorded mileage
   - Date of the mileage record

The listed fields describe the intended data structure.

Use Row Level Security (RLS) policies to ensure that
registered users can access only their own data.

Demo data should be separate from registered user data.

### Visual Design

Create a clean, modern and user-friendly interface.

Use the following design guidelines:

- Light beige background
- Dark blue primary color
- Warm yellow accents
- Clear and readable typography
- Simple navigation
- Cards for displaying vehicle information
- Charts for displaying maintenance expenses
- Clear registration status indicators
- Consistent spacing and visual hierarchy
- Responsive layout for desktop and mobile screens

The application should resemble a modern digital
vehicle maintenance booklet.

### Technologies

- React
- TypeScript
- Tailwind CSS
- Vite
- Supabase
- Lovable
- GitHub

### Expected Result

Deliver a functional minimum viable product (MVP)
that allows vehicle owners to manage their vehicles,
maintenance expenses, mileage and service history.

The application should support real user authentication,
database persistence, separation of user data
and a responsive bilingual interface.

## Razvoj aplikacije

Aplikacija je razvijana u nekoliko faza:

1. Definisanje ideje i zahtjeva kroz razgovor sa Lovable alatom.
2. Izrada početnog korisničkog interfejsa.
3. Implementacija demo funkcionalnosti.
4. Povezivanje sa Supabase bazom podataka.
5. Implementacija registracije i prijave korisnika.
6. Podešavanje sigurnosnih pravila za pristup podacima.
7. Ručno testiranje funkcionalnosti.
8. Objavljivanje aplikacije i povezivanje sa GitHubom.

## Linkovi

- [AutoTrack aplikacija](https://autotrack-almir.lovable.app)
- [GitHub repozitorij](https://github.com/almir-fejzic/autotrack-almir)

Projekat je izrađen u okviru kursa From Code to Career, 2026.
