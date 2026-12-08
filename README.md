# AI Passport

AI Passport is a project to standardize local business information for AI discovery. The product direction is to collect information once, validate and organize it, then generate business profiles suited to the platforms that can accept them.

## Current prototype

This repository contains **Soi Gương AI**, a Vietnamese prototype for reviewing how a local business presents information such as its menu, contact options, and frequently asked questions. The standardized profile and platform-specific output workflow are the product direction. Platform integrations have yet to be verified.

## Preview locally

From the repository root, serve the static frontend with Python 3.

```sh
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000). See [Soi Gương AI planning notes](docs/gemini-chatbot/README.md) for the earlier chatbot design and its status.
