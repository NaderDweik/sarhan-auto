# Sarhan Auto Care

An independent garage in Marka where you can watch your repair live and approve every dinar.

**Live demo:** [English](https://naderdweik.github.io/sarhan-auto/) · [العربية](https://naderdweik.github.io/sarhan-auto/ar/)

> **Concept project.** Sarhan Auto Care is a fictional business, not a real client. This site was designed and built as a portfolio piece by Nibnee.

![Sarhan Auto Care, English version](screenshots/en.webp)

<details>
<summary>Arabic version</summary>

![Sarhan Auto Care, Arabic version](screenshots/ar.webp)

</details>

## The brief (fictional)

Customers kept calling to ask “is my car ready?”, extra repairs were approved over unclear phone calls, prices felt arbitrary, and bookings lived on a whiteboard.

## The solution

A workshop-dashboard site built around a live repair tracker: a job code shows every step, mechanic notes and photos, and lets the customer approve or decline each extra item while the total updates. A fixed-price menu by car class powers online booking with pickup and delivery.

## Features

- Live repair tracker with job code + phone check
- Approve or decline extra work, total updates live
- Step timeline, mechanic notes and bay photos
- Fixed-price menu that changes with car class
- Service booking with make/model, slots and pickup
- Odometer-based service planner

## Pages

Home · Services & prices · Book a service · Track my car · About

## Built with

- [Astro](https://astro.build) and TypeScript
- [GSAP](https://gsap.com) for animation
- English (`/`) and right-to-left Arabic (`/ar`)

## Run it locally

Needs Node 22.12 or newer.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static build in dist/
```

## Code layout

- `src/site/`: the website itself: page sections, content in both languages, and artwork
- `src/layouts/Shell.astro`: HTML shell, photo credits and language switch
- `src/pages/`: the English and Arabic routes

Photos are from [Unsplash](https://unsplash.com), loaded from its CDN, with photographers credited in the site footer.
