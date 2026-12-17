# BuildCalc – RCC Quantity & Cost Estimator

A full-stack web app that estimates concrete, cement, sand, aggregate and steel quantities, and material cost, for RCC beams, columns, slabs and footings.

- **Frontend:** React 18 (Vite), functional components with hooks
- **Backend:** Node.js + Express REST API
- **Storage:** JSON file
- **Tests:** Node's built-in test runner + Supertest

## Features
- Add elements (type, concrete grade M15/M20/M25, L × B × D, count) and see a live bill of quantities
- Edit material rates (₹) and get an updated cost breakdown
- Save, open and delete estimates through the REST API
- Server-side input validation with clear error messages

## How the quantities are calculated
- Wet concrete volume = L × B × D × count
- Dry volume = wet volume × 1.54
- Cement, sand and aggregate are split by the nominal mix ratio (M20 = 1 : 1.5 : 3)
- Cement bags = cement volume × 1440 kg/m³ ÷ 50 kg
- Steel = volume × typical steel % (beam 2%, column 2.5%, slab 1%, footing 0.8%) × 7850 kg/m³

## API
| Method | Route | Description |
|---|---|---|
| POST | `/api/calculate` | Calculate quantities and cost without saving |
| GET | `/api/estimates` | List saved estimates |
| GET | `/api/estimates/:id` | Get one estimate |
| POST | `/api/estimates` | Save an estimate |
| DELETE | `/api/estimates/:id` | Delete an estimate |

## Run locally
```bash
# Terminal 1 – API on http://localhost:4000
cd server
npm install
npm start

# Terminal 2 – React app on http://localhost:5173
cd client
npm install
npm run dev
```

Run the tests with `cd server && npm test`.

## Project structure
```
server/
  src/estimate.js   quantity and cost calculations
  src/app.js        Express routes and validation
  src/store.js      JSON file storage
  src/index.js      starts the server
  test/             unit and API tests
client/
  src/App.jsx       state, data loading, layout
  src/api.js        fetch wrapper for the REST API
  src/components/   ElementForm, ResultTable, SavedList
```
