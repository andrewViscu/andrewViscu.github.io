 const desktop = document.querySelector('.desktop')
    const windows = [...desktop.querySelectorAll('.desktop-window')]
    const launchers = [...document.querySelectorAll('a[href^="#"]')]
    let opener

    function showWindow(id, focusTitle = false) {
      for (const panel of windows) {
        panel.hidden = panel.id !== id
        if (!panel.hidden && focusTitle) panel.querySelector('h2').focus({ preventScroll: true })
      }
      for (const launcher of launchers) {
        if (id && launcher.hash === '#' + id && !launcher.classList.contains('home') &&
            launcher.closest('nav')) {
          launcher.setAttribute('aria-current', 'page')
        } else {
          launcher.removeAttribute('aria-current')
        }
      }
    }

    function showLocation(focusTitle = false) {
      const id = location.hash.slice(1)
      if (id === 'desktop') {
        showWindow(null)
        return
      }
      showWindow(windows.some(panel => panel.id === id) ? id : 'about', focusTitle)
    }

    for (const launcher of launchers) {
      launcher.addEventListener('click', event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        if (launcher.closest('nav')) opener = launcher
        if (location.hash !== launcher.hash) history.pushState(null, '', launcher.hash)
        showLocation(true)
        window.scrollTo(0, 0)
      })
    }
    for (const button of desktop.querySelectorAll('.window-close')) {
      button.addEventListener('click', () => {
        const panel = button.closest('.desktop-window')
        const launcher = opener?.hash === '#' + panel.id ? opener :
          document.querySelector('.menu a:not(.home)[href="#' + panel.id + '"]')
        history.pushState(null, '', '#desktop')
        showWindow(null)
        launcher.focus()
      })
    }
    window.addEventListener('hashchange', () => showLocation(!document.querySelector('.ready-window').open))
    desktop.dataset.enhanced = ''
    showLocation()

    const pixels = {
      close: ['1000001', '0100010', '0010100', '0001000', '0010100', '0100010', '1000001'],
      hide: ['0000000', '0000000', '0000000', '1111111', '0000000', '0000000', '0000000'],
      expand: ['0001111', '0000011', '0000101', '0000001', '1010000', '1100000', '1111000'],
      restore: ['0000001', '0000010', '0001110', '0010100', '0111000', '0100000', '1000000'],
      R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
      e: ['00000', '00000', '01110', '10001', '11111', '10000', '01111'],
      a: ['00000', '00000', '01110', '00001', '01111', '10001', '01111'],
      d: ['00001', '00001', '01111', '10001', '10001', '10001', '01111'],
      y: ['00000', '00000', '10001', '10001', '01111', '00001', '01110'],
      '?': ['01110', '10001', '00010', '00100', '00100', '00000', '00100'],
      O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
      K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001']
    }

    function paint(canvas, patterns, gap = 1) {
      const context = canvas.getContext('2d')
      if (!context) return false
      context.clearRect(0, 0, canvas.width, canvas.height)
      context.fillStyle = '#202020'
      let offset = 0
      for (const pattern of patterns) {
        pattern.forEach((row, y) => {
          Array.from(row).forEach((bit, x) => {
            if (bit === '1') context.fillRect(offset + x, y, 1, 1)
          })
        })
        offset += pattern[0].length + gap
      }
      return true
    }

    function addPixelText(label, scale) {
      const canvas = document.createElement('canvas')
      const patterns = Array.from(label.textContent, character => pixels[character])
      canvas.width = patterns.length * 6 - 1
      canvas.height = 7
      canvas.style.width = canvas.width * scale + 'px'
      canvas.style.height = canvas.height * scale + 'px'
      canvas.className = 'pixel-text'
      canvas.setAttribute('aria-hidden', 'true')
      if (paint(canvas, patterns)) {
        label.classList.add('visually-hidden')
        label.after(canvas)
      }
    }

    const windowPanel = document.querySelector('.ready-window')
    const content = windowPanel.querySelector('.ready-content')
    const [close, hide, expand] = windowPanel.querySelectorAll('.window-control')
    const ok = windowPanel.querySelector('.ready-ok')
    let expanded = false

    for (const icon of windowPanel.querySelectorAll('[data-icon]')) {
      paint(icon, [pixels[icon.dataset.icon]])
    }
    addPixelText(windowPanel.querySelector('.ready-prompt span'), 3)
    addPixelText(ok.querySelector('span'), 2)

    function setAction(button, label) {
      button.setAttribute('aria-label', label)
      button.title = label
    }

    function showReadyWindow() {
      content.hidden = false
      windowPanel.dataset.size = expanded ? 'expanded' : 'normal'
      hide.setAttribute('aria-expanded', 'true')
      setAction(hide, 'Hide')
    }

    function dismiss() {
      windowPanel.close()
    }

    const shell = document.querySelector('.portfolio-shell')
    windowPanel.addEventListener('close', () => {
      shell.hidden = false
      shell.classList.add('revealed')
      showLocation(true)
      if (location.hash === '#desktop') document.querySelector('.home').focus()
    })

    close.addEventListener('click', dismiss)
    ok.addEventListener('click', dismiss)
    hide.addEventListener('click', () => {
      if (content.hidden) {
        showReadyWindow()
        return
      }
      content.hidden = true
      windowPanel.dataset.size = 'hidden'
      hide.setAttribute('aria-expanded', 'false')
      setAction(hide, 'Show')
    })
    expand.addEventListener('click', () => {
      expanded = content.hidden || !expanded
      showReadyWindow()
      expand.setAttribute('aria-pressed', String(expanded))
      setAction(expand, expanded ? 'Restore size' : 'Expand')
      paint(expand.querySelector('canvas'), [pixels[expanded ? 'restore' : 'expand']])
    })
    if (typeof windowPanel.showModal === 'function') {
      shell.hidden = true
      windowPanel.showModal()
    }

    // Set these to the contact details you want to publish.
    const contactDetails = { email: '', linkedin: '', github: '' }
    const status = document.querySelector('#contact-status')

    for (const profile of ['linkedin', 'github']) {
      if (contactDetails[profile]) {
        const link = document.getElementById(profile)
        link.href = contactDetails[profile]
        link.removeAttribute('aria-disabled')
      }
    }

    document.querySelector('#contact-form').addEventListener('submit', event => {
      event.preventDefault()
      if (!contactDetails.email) {
        status.textContent = 'The contact email hasn’t been configured yet.'
        status.hidden = false
        return
      }
      const fields = new FormData(event.currentTarget)
      const subject = encodeURIComponent('Portfolio message from ' + fields.get('name'))
      const body = encodeURIComponent(fields.get('message') + '\n\nReply to ' + fields.get('email'))
      location.href = 'mailto:' + contactDetails.email + '?subject=' + subject + '&body=' + body
    })