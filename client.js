/**
 * Client half of the send-key bundle.
 *
 * The DSH composer ships fixed gestures: plain Enter submits with the
 * configured Queue/Steer delivery, Ctrl/Cmd+Enter submits with the
 * complementary delivery, and Shift+Enter breaks the line.
 *
 * This module swaps them without touching the composer's own logic. It listens
 * in the capture phase before the editor sees the key, stops that real event,
 * and re-dispatches an equivalent synthetic keydown carrying the modifiers the
 * composer already understands. Menus, IME composition, held-key suppression
 * and the locked/busy checks therefore keep working, because the composer still
 * runs its normal arbitration on the synthetic event.
 *
 * Mapping:
 *   Enter              -> Shift+Enter          (line break)
 *   Ctrl/Cmd+Enter     -> Enter                (send, configured delivery)
 *   Shift+Enter        -> Ctrl/Cmd+Enter       (send, complementary delivery)
 */

window.__ModuleLoader__.load({
  id: 'dsh-send-key',
  factory() {
    /** Synthetic events this module dispatched, so they are never remapped twice. */
    const synthetic = new WeakSet()

    /** True for a DOM element, without depending on the global Element class. */
    function isElement(value) {
      return value !== null && typeof value === 'object' && value.nodeType === 1
    }

    /** The Lexical composer root that owns this event target, or null elsewhere. */
    function composerRoot(target) {
      if (!isElement(target) || typeof target.closest !== 'function') return null
      return target.closest('[data-lexical-editor="true"]')
    }

    /**
     * Whether the command/mention menu currently holds a highlighted row.
     *
     * The composer keeps focus in the editor while its menu is open and the
     * highlight rides `aria-activedescendant`, so a plain Enter that carries
     * that marker must reach the menu instead of inserting a line break.
     * Only that marker is trusted: a stale `aria-expanded` would send a draft
     * the user meant to keep on one more line.
     */
    function menuOwnsEnter(root) {
      let node = root
      for (let depth = 0; node !== null && depth < 8; depth += 1) {
        if (typeof node.getAttribute === 'function') {
          const active = node.getAttribute('aria-activedescendant')
          if (active !== null && active !== '') return true
        }
        node = node.parentElement
      }
      return false
    }

    /** Re-dispatch Enter on the same target with the modifiers the composer expects. */
    function redispatch(target, shiftKey, ctrlKey, repeat) {
      const event = new KeyboardEvent('keydown', {
        key: 'Enter',
        code: 'Enter',
        location: 0,
        bubbles: true,
        cancelable: true,
        composed: true,
        // Carried over so a held key cannot machine-gun submissions.
        repeat: repeat === true,
        shiftKey: shiftKey === true,
        ctrlKey: ctrlKey === true,
        altKey: false,
        metaKey: false,
      })
      try {
        Object.defineProperty(event, 'keyCode', { configurable: true, get: () => 13 })
        Object.defineProperty(event, 'which', { configurable: true, get: () => 13 })
      } catch {
        // Legacy fields are best effort; the composer reads key and modifiers.
      }
      synthetic.add(event)
      target.dispatchEvent(event)
    }

    /** The remapped gesture for this keydown, or null when it must stay untouched. */
    function plan(event) {
      if (synthetic.has(event)) return null
      if (event.key !== 'Enter' && event.keyCode !== 13) return null
      if (event.isComposing === true || event.keyCode === 229) return null
      if (event.altKey === true) return null
      if (typeof event.getModifierState === 'function' && event.getModifierState('AltGraph')) return null

      const root = composerRoot(event.target)
      if (root === null) return null

      const ctrl = event.ctrlKey === true || event.metaKey === true
      const shift = event.shiftKey === true
      // Shift+Ctrl/Cmd stays with the application's own shortcuts.
      if (ctrl && shift) return null
      // A highlighted menu row owns plain Enter so commands and references still pick.
      if (!ctrl && !shift && menuOwnsEnter(root)) return null

      if (shift) return { shiftKey: false, ctrlKey: true } // complementary delivery
      if (ctrl) return { shiftKey: false, ctrlKey: false } // send with the configured delivery
      return { shiftKey: true, ctrlKey: false } // line break
    }

    return {
      inject: [],
      apply(ctx) {
        function onKeyDown(event) {
          const next = plan(event)
          if (next === null) return
          event.preventDefault()
          event.stopImmediatePropagation()
          redispatch(event.target, next.shiftKey, next.ctrlKey, event.repeat)
        }

        function install() {
          window.addEventListener('keydown', onKeyDown, true)
          return () => window.removeEventListener('keydown', onKeyDown, true)
        }

        if (typeof ctx.effect === 'function') ctx.effect(install, 'dsh-send-key: composer keys')
        else install()
      },
    }
  },
})
