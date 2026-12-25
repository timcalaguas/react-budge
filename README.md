# Budge

A mobile-first personal finance tracker with a game-inspired twist. Amounts are shown in Philippine pesos (₱).

**Live demo:** https://react-budge.netlify.app

## Features

- **Base:** swipeable balance cards (including Loot in Hand and Vault) with a bank / e-wallet breakdown, quick actions and recent logs.
- **Add Loot:** record money coming in to an account.
- **Move to Vault:** set money aside as savings.
- **Burn Loot:** record spending as a single entry, by item or split equally.
- **Trade Logs:** review income, vault transfers and spending.
- **Stashes:** sinking funds for upcoming goals.
- **Party:** track party members and their bounties.
- **Cards:** track credit card limits, balances, utilization, statement days and due days.

## Glossary

| Term | Meaning |
|---|---|
| Loot | Money |
| Vault | Savings |
| Burn | Spend |
| Trade Log | Transaction record |
| Stash | Savings goal |

## Tech stack

- React
- TypeScript
- Vite

## Getting started

You need [Node.js](https://nodejs.org) and npm.

```bash
git clone <repository-url>
cd <project-folder>
npm install
npm run dev
```

Then open http://localhost:5173.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Preview the production build |
