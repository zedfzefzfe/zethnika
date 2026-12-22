import fs from "fs"
import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { inspectAttr } from 'kimi-plugin-inspect-react'
import type { Plugin } from "vite"
import { FAQS, PHONE, PLACE, PRESENTATION, SEO } from "./src/data/atelier"

const esc = (t: string) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

// Écrit dist/atelier-bouquet.html : la même page, avec son titre, sa description, ses données
// structurées et son texte déjà dans le HTML, pour les moteurs et les IA qui n'exécutent pas le JS.
const atelierSeo = (): Plugin => ({
  name: "atelier-seo",
  apply: "build",
  closeBundle() {
    const dist = path.resolve(__dirname, "dist")
    const offer = (name: string, price: string) => ({
      "@type": "Offer", name, price, priceCurrency: "MAD", url: SEO.url,
    })
    const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Service",
          "@id": `${SEO.url}#atelier`,
          name: "Atelier Bouquet by Zethnika",
          serviceType: "Atelier de fabrication de bougies parfumées",
          description: PRESENTATION.join(" "),
          url: SEO.url,
          image: SEO.image,
          areaServed: { "@type": "City", name: "Casablanca" },
          provider: {
            "@type": "LocalBusiness",
            name: "Zethnika",
            url: "https://www.zethnika.com/",
            image: SEO.image,
            telephone: `+${PHONE}`,
          },
          availableChannel: {
            "@type": "ServiceChannel",
            serviceLocation: {
              "@type": "Place",
              name: PLACE.name,
              hasMap: PLACE.map,
              address: {
                "@type": "PostalAddress",
                streetAddress: PLACE.street,
                addressLocality: "Casablanca",
                addressCountry: "MA",
              },
            },
          },
          offers: [offer("Solo", "400"), offer("Duo", "750"), offer("Groupe privé", "4500")],
        },
        {
          "@type": "FAQPage",
          "@id": `${SEO.url}#faq`,
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        },
      ],
    }
    const head = [
      `<meta name="description" content="${esc(SEO.description)}" />`,
      `<link rel="canonical" href="${SEO.url}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:locale" content="fr_MA" />`,
      `<meta property="og:site_name" content="Zethnika" />`,
      `<meta property="og:title" content="${esc(SEO.title)}" />`,
      `<meta property="og:description" content="${esc(SEO.description)}" />`,
      `<meta property="og:url" content="${SEO.url}" />`,
      `<meta property="og:image" content="${SEO.image}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`,
    ].join("\n    ")
    const text = [
      "<h1>Atelier bougies parfumées à Casablanca</h1>",
      ...PRESENTATION.map((t) => `<p>${esc(t)}</p>`),
      ...FAQS.map((f) => `<h2>${esc(f.q)}</h2><p>${esc(f.a)}</p>`),
    ].join("\n      ")
    const html = fs
      .readFileSync(path.join(dist, "index.html"), "utf8")
      .replace(/<html lang="[^"]*">/, '<html lang="fr">')
      .replace(/<title>.*?<\/title>/, () => `<title>${esc(SEO.title)}</title>\n    ${head}`)
      .replace('<div id="root"></div>', () => `<div id="root"></div>\n    <noscript>\n      ${text}\n    </noscript>`)
    fs.writeFileSync(path.join(dist, "atelier-bouquet.html"), html)
  },
})

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [inspectAttr(), react(), atelierSeo()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
