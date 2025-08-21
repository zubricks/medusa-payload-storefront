// src/app/(storefront)/[...slug]/page.tsx
import { headers } from "next/headers"
import { notFound } from "next/navigation"

// Region/country codes you expect at the start of the path.
// Adjust as needed for your store.
const REGION_OR_COUNTRY = new Set([
  "us","dk","de","fr","gb","ca","au","se","no","fi","nl","es","it","pt","ie","pl","at","be","ch"
])

function getBaseUrl() {
  const env = process.env.NEXT_PUBLIC_SITE_URL
  if (env) return env.replace(/\/+$/, "")
  const h = headers()
  const proto = h.get("x-forwarded-proto") ?? "http"
  const host = h.get("x-forwarded-host") ?? h.get("host")
  if (!host) return ""
  return `${proto}://${host}`
}

/**
 * Strips region prefixes from the slug:
 *  - /about-us                -> ["about-us"]
 *  - /us/about-us             -> ["about-us"]
 *  - /dk/us/about-us          -> ["about-us"]  (country + region style)
 *  - /dk/us                   -> []            (no page slug -> skip)
 */
function normalizeForCms(slugSegments?: string[]) {
  if (!slugSegments || slugSegments.length === 0) return []

  // If the first segment is a region/country code, drop it
  let i = 0
  if (REGION_OR_COUNTRY.has(slugSegments[0]?.toLowerCase())) {
    i = 1
    // If the second is also region-like (country + region format), drop it too
    if (REGION_OR_COUNTRY.has(slugSegments[1]?.toLowerCase())) {
      i = 2
    }
  }
  return slugSegments.slice(i)
}

async function getPage(slugSegments?: string[]) {
  const cmsSegments = normalizeForCms(slugSegments)

  // No remaining segments -> it's just a region (or homepage). Let Medusa handle it.
  if (cmsSegments.length === 0) return null

  const slug = cmsSegments.join("/")
  const base = getBaseUrl()
  if (!base) return null

  // /api/pages?where[slug][equals]={slug}&limit=1&draft=false
  const url = new URL("/api/pages", base)
  url.search = new URLSearchParams({
    "where[slug][equals]": slug,
    limit: "1",
    draft: "false",
  }).toString()

  const res = await fetch(url.toString(), { next: { revalidate: 60 } })
  if (!res.ok) return null
  const data = await res.json()
  return data?.docs?.[0] ?? null
}

export default async function Page({ params }: { params: { slug?: string[] } }) {
  const page = await getPage(params.slug)
  if (!page || page.status !== "published") return notFound()

  return (
    <main className="prose mx-auto px-4 py-10">
      {page.hero?.url && (
        <img
          src={page.hero.url}
          alt={page.hero.alt || page.title}
          className="mb-8 w-full h-auto"
        />
      )}
      <h1 className="mb-6">{page.title}</h1>
      <article dangerouslySetInnerHTML={{ __html: page.content?.html || "" }} />
    </main>
  )
}
