document.addEventListener('DOMContentLoaded', function () {
  // Apply layout toggles from data attributes
  var body = document.body
  var container = document.querySelector('.container')
  if (body && container) {
    var s = (body.dataset.sidebar || '').toLowerCase()
    if (s === 'false' || s === '0' || s === 'off' || s === '') {
      container.classList.remove('has-sidebar')
    }
  }
  // Theme: restore and toggle
  var theme = localStorage.getItem('theme')
  if (theme === 'dark' || theme === 'light') document.documentElement.setAttribute('data-theme', theme)
  var themeBtn = document.getElementById('themeToggle')
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme')
      var next = cur === 'dark' ? 'light' : 'dark'
      document.documentElement.setAttribute('data-theme', next)
      localStorage.setItem('theme', next)
    })
  }

  // Search modal
  var sm = document.getElementById('searchModal')
  var sb = document.getElementById('searchToggle')
  var sc = document.getElementById('searchClose')
  var sf = document.getElementById('searchForm')
  var si = document.getElementById('searchInput')
  function openSearch() { if (!sm) return; sm.setAttribute('aria-hidden', 'false'); setTimeout(function(){ si && si.focus() }, 0) }
  function closeSearch() { if (!sm) return; sm.setAttribute('aria-hidden', 'true') }
  if (sb) sb.addEventListener('click', openSearch)
  if (sc) sc.addEventListener('click', closeSearch)
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSearch() })
  if (sf) sf.addEventListener('submit', function (e) {
    // Let native GET action work if present; fallback to /search/q
    if (!sf.action) {
      e.preventDefault()
      var q = si ? si.value.trim() : ''
      if (q) window.location.href = '/search/' + encodeURIComponent(q)
    }
  })

  // TOC generation from h1-h3 in article
  var article = document.getElementById('article')
  var toc = document.getElementById('toc')
  if (article && toc) {
    var hs = article.querySelectorAll('h1, h2, h3')
    if (hs.length) {
      var frag = document.createDocumentFragment()
      hs.forEach(function (h, i) {
        var id = h.id || ('h-' + i)
        h.id = id
        var a = document.createElement('a')
        a.href = '#' + id
        a.textContent = h.textContent
        if (h.tagName === 'H2') a.className = 'toc-h2'
        if (h.tagName === 'H3') a.className = 'toc-h3'
        frag.appendChild(a)
      })
      toc.innerHTML = ''
      toc.appendChild(frag)
    }
  }

  // Code blocks: add Copy button; trigger Prism if present
  var blocks = document.querySelectorAll('pre > code')
  blocks.forEach(function (code) {
    var pre = code.parentElement
    var b = document.createElement('button')
    b.type = 'button'
    b.textContent = 'Copy'
    b.style.cssText = 'position:absolute;right:8px;top:8px;padding:4px 8px;border-radius:6px;border:1px solid #e5e7eb;background:#fff;cursor:pointer'
    pre.style.position = 'relative'
    b.addEventListener('click', function () {
      var txt = code.innerText || code.textContent || ''
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt)
        b.textContent = 'Copied!'
        setTimeout(function(){ b.textContent = 'Copy' }, 1200)
      }
    })
    pre.appendChild(b)
  })
  if (window.Prism && typeof window.Prism.highlightAll === 'function') window.Prism.highlightAll()

  // Cover slider behavior when type is slider
  var cover = document.getElementById('cover')
  if (cover && cover.dataset.type === 'slider') {
    var items = cover.querySelector('.cover__items')
    var prev = cover.querySelector('.cover__nav--prev')
    var next = cover.querySelector('.cover__nav--next')
    var idx = 0
    function update() {
      items.style.transform = 'translateX(' + (-idx * 100) + '%)'
      items.style.display = 'flex'
      items.style.transition = 'transform .3s ease'
      Array.prototype.forEach.call(items.children, function (n) { n.style.flex = '0 0 100%' })
    }
    if (prev) prev.addEventListener('click', function () { idx = Math.max(0, idx - 1); update() })
    if (next) next.addEventListener('click', function () { idx = Math.min(items.children.length - 1, idx + 1); update() })
  }

  // In-feed ad stub: insert placeholder every Nth item if configured
  var list = document.getElementById('postList')
  if (list) {
    var interval = parseInt(list.dataset.infeedInterval || body.dataset.adsInfeedInterval || '', 10)
    var client = body.dataset.adsClient || ''
    var slot = list.dataset.infeedSlot || body.dataset.adsInfeedSlot || ''
    var show = (body.dataset.adsInfeedShow || '').toLowerCase() === 'true'
    if (show && client && slot && Number.isFinite(interval) && interval > 0) {
      var nodes = list.querySelectorAll('.post-list__items > *')
      Array.prototype.forEach.call(nodes, function (n, i) {
        if ((i + 1) % interval === 0) {
          var ad = document.createElement('div')
          ad.className = 'ads-slot'
          ad.setAttribute('data-ad-client', client)
          ad.setAttribute('data-ad-slot', slot)
          list.querySelector('.post-list__items').insertBefore(ad, n.nextSibling)
        }
      })
    }
  }

  // Basic ad slot show/hide by flags
  function toggleAd(id, showFlag, slotName) {
    var el = document.getElementById(id)
    if (!el) return
    if (!showFlag) { el.classList.add('is-hidden'); return }
    el.classList.remove('is-hidden')
    if (slotName) el.setAttribute('data-ad-slot', slotName)
    if (body.dataset.adsClient) el.setAttribute('data-ad-client', body.dataset.adsClient)
  }
  toggleAd('ads-main-top', (body.dataset.adsMainTopShow || '').toLowerCase() === 'true', body.dataset.adsMainTopSlot)
  toggleAd('ads-main-bottom', (body.dataset.adsMainBottomShow || '').toLowerCase() === 'true', body.dataset.adsMainBottomSlot)
  toggleAd('ads-post-top', (body.dataset.adsPostTopShow || '').toLowerCase() === 'true', body.dataset.adsPostTopSlot)
  toggleAd('ads-post-bottom', (body.dataset.adsPostBottomShow || '').toLowerCase() === 'true', body.dataset.adsPostBottomSlot)
  toggleAd('ads-sidebar', (body.dataset.adsSidebarShow || '').toLowerCase() === 'true', body.dataset.adsSidebarSlot)
})
