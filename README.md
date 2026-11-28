# Birou

Tichete de suport. API-ul Express ține tichetele și răspunsurile în două tabele. Interfața React listează tichetele, schimbă statusul și adaugă un răspuns.

Statusuri permise: `open` → `waiting` sau `closed`, `waiting` → `open` sau `closed`, `closed` → `open`.

## Pornire

Două terminale.

```powershell
cd server
npm install
npm test
npm run dev
```

```powershell
cd client
npm install
npm run dev
```

API: http://localhost:4010  
Interfață: http://localhost:5174
