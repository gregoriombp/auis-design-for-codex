// Compare multisets across identical test states. Never read form values.
() => {
  const chrome = "nextjs-portal,[data-auis-ui],[data-auis-review],[data-auis-edit],[data-auis-states],[data-auis-dot],[data-auis-portal],[data-auis-ge-cursor]"
  const clean = value => (value || "").replace(/\s+/g, " ").trim().slice(0, 120)
  const label = el => clean(el.getAttribute("aria-label") || el.labels?.[0]?.textContent || el.getAttribute("title") || el.textContent)
  const list = (selector, get) => Array.from(document.querySelectorAll(selector))
    .filter(el => !el.closest(chrome))
    .map(el => get(el) || "(unnamed)").sort()
  return {
    links: list("a[href]", el => {
      const href = el.getAttribute("href")
      if (!href || /^(?:javascript|data|tel|mailto):/i.test(href)) return label(el) || "(special link)"
      return href.split(/[?#]/)[0] + " | " + label(el)
    }),
    buttons: list("button,[role=button],[role=tab],[role=menuitem],[role=switch]", label),
    fields: list("input:not([type=hidden]),select,textarea,[role=combobox],[role=textbox]", el =>
      clean(el.getAttribute("name") || el.getAttribute("aria-label") || el.labels?.[0]?.textContent || el.id || el.getAttribute("placeholder"))),
    testids: list("[data-testid]", el => el.getAttribute("data-testid")),
    headings: list("h1,h2,h3,h4,h5,h6,[role=heading]", label),
  }
}
