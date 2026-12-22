import fs from "fs"
import path from "path"
import { pathToFileURL } from "url"
import sharp from "sharp"
import react from "@vitejs/plugin-react"
import { build, defineConfig } from "vite"
import { inspectAttr } from 'kimi-plugin-inspect-react'
import type { Plugin } from "vite"
import { DEPOSIT, FAQS, IMAGE_WIDTHS, PHONE, PLACE, PRESENTATION, SEO } from "./src/data/atelier"

const esc = (t: string) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

// Écrit dist/atelier-bouquet.html : la même page, avec son titre, sa description, ses données
// structurées et son texte déjà dans le HTML, pour les moteurs et les IA qui n'exécutent pas le JS.
const atelierSeo = (): Plugin => ({
  name: "atelier-seo",
  apply: "build",
  async closeBundle() {
    const dist = path.resolve(__dirname, "dist")

    // Versions WebP légères de toutes les photos de l'atelier (les originaux ne changent pas)
    const photos = path.join(dist, "images/atelier")
    const web = path.join(photos, "web")
    fs.mkdirSync(web, { recursive: true })
    await Promise.all(
      fs.readdirSync(photos).filter((f) => /\.(jpe?g|png|webp)$/.test(f)).flatMap((f) =>
        IMAGE_WIDTHS.map((width) =>
          sharp(path.join(photos, f)).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(web, `${f}-${width}.webp`))
        )
      )
    )

    // Fichiers dont le haut de la page a besoin : demandés tout de suite, en parallèle
    const assets = fs.readdirSync(path.join(dist, "assets"))
    const asset = (re: RegExp) => assets.filter((f) => re.test(f)).map((f) => `/assets/${f}`)
    const preload = [
      `<link rel="preload" as="image" href="/images/atelier/hero-bougies.jpg" fetchpriority="high" />`,
      `<link rel="preload" as="image" href="/images/logo-white.webp" />`,
      ...asset(/^(libre-franklin-latin-wght-normal|dm-serif-display-latin-400-(normal|italic))-.*\.woff2$/).map(
        (href) => `<link rel="preload" as="font" type="font/woff2" href="${href}" crossorigin />`
      ),
      ...asset(/^Reservation-.*\.js$/).map((href) => `<link rel="modulepreload" href="${href}" crossorigin />`),
    ]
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
      ...preload,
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
    // La page complète, déjà écrite : elle s'affiche avant l'arrivée du JavaScript
    const ssr = path.resolve(__dirname, "node_modules/.prerender")
    await build({
      configFile: false,
      root: __dirname,
      logLevel: "warn",
      plugins: [inspectAttr(), react()],
      resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
      build: { ssr: "src/prerender.tsx", outDir: ssr, emptyOutDir: true, copyPublicDir: false },
    })
    const { render } = await import(pathToFileURL(path.join(ssr, "prerender.js")).href)
    const page = ((await render()) as string).replace(/^(<link[^>]*>)+/, "")

    // Styles directement dans la page : une requête de moins avant l'affichage
    const inlineCss = (_: string, file: string) =>
      `<style>${fs.readFileSync(path.join(dist, "assets", file), "utf8").replace(/url\((["']?)\.\//g, "url($1/assets/")}</style>`

    // Avant que React soit prêt, le formulaire ne doit pas recharger la page
    const guard = `<script>document.addEventListener("submit",function(e){if(document.querySelector("#root[data-prerendered]"))e.preventDefault()},true)</script>`

    const html = fs
      .readFileSync(path.join(dist, "index.html"), "utf8")
      .replace(/<html lang="[^"]*">/, '<html lang="fr">')
      .replace(/<title>.*?<\/title>/, () => `<title>${esc(SEO.title)}</title>\n    ${head}`)
      .replace(/<link rel="stylesheet"[^>]*href="\.?\/assets\/([^"]+\.css)"[^>]*>/, inlineCss)
      .replace('<div id="root"></div>', () => `${guard}\n    <div id="root" data-prerendered>${page}</div>`)
    if (html.includes('rel="stylesheet"') || !html.includes("<h1")) throw new Error("atelier-bouquet.html : page incomplète")
    fs.writeFileSync(path.join(dist, "atelier-bouquet.html"), html)

    // Résumé du site pour les assistants IA (ChatGPT, Claude, Perplexity…)
    fs.writeFileSync(
      path.join(dist, "llms.txt"),
      [
        "# Zethnika",
        "",
        "> Bougies parfumées artisanales et atelier de bouquets de bougies à Casablanca, Maroc.",
        "",
        ...PRESENTATION.flatMap((t) => [t, ""]),
        "## Atelier Bouquet",
        "",
        `- [Réserver l'atelier](${SEO.url}): 400 DH pour 1 personne, 750 DH pour 2, acompte de ${DEPOSIT} DH`,
        `- [Lieu : ${PLACE.name}](${PLACE.map}): ${PLACE.address}. ${PLACE.near}`,
        "",
        "## Boutique",
        "",
        "- [Accueil](https://www.zethnika.com/): bougies artisanales Zethnika",
        "- [Collection](https://www.zethnika.com/collection): toutes les bougies",
        "",
        "## Questions fréquentes",
        "",
        ...FAQS.flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
      ].join("\n")
    )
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
