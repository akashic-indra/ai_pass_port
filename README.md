# AI Passport

AI Passport is a project to standardize local business information for AI discovery. The product direction is to collect information once, validate and organize it, then generate business profiles suited to the platforms that can accept them.

## Current prototype

This repository contains **Soi Gương AI**, a Vietnamese prototype for reviewing how a local business presents information such as its menu, contact options, and frequently asked questions. The standardized profile and platform-specific output workflow are the product direction. Platform integrations have yet to be verified.

## What to build next

Start with the [product direction and pilot handoff](docs/product-direction-vi.md). The first pilot takes a business owner from a mobile review of public information to an approved AI Passport profile and two outputs derived from it.

## Preview locally

From the repository root, serve the static frontend with Python 3.

```sh
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000). See the [Soi Gương AI planning archive](docs/gemini-chatbot/README.md) for earlier implementation notes.
