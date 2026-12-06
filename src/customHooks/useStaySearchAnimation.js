import { useLayoutEffect, useRef } from 'react'

export function useStaySearchAnimation(activeField, isMobile, popoverTarget) {
    const searchFormRef = useRef(null)
    const pillRef = useRef(null)
    const popoverRef = useRef(null)
    // Let the form expand before animating its pill and popover.
    const isOpeningFromCompactRef = useRef(false)

    useLayoutEffect(() => {
        const form = searchFormRef.current
        const pill = pillRef.current
        if (!form || !pill) return

        if (!activeField) {
            isOpeningFromCompactRef.current = false
            pill.classList.remove('visible', 'ready')
            return
        }

        const targets = {
            destination: '.stay-destination-field',
            dates: '.stay-date-field',
            guests: '.guest-search',
        }
        const target = form.querySelector(targets[activeField])
        if (!target) return

        function positionPill() {
            const formBounds = form.getBoundingClientRect()
            const targetBounds = target.getBoundingClientRect()
            pill.style.setProperty('--pill-x', `${targetBounds.left - formBounds.left}px`)
            pill.style.setProperty('--pill-width', `${targetBounds.width}px`)
            pill.classList.add('visible')
        }

        if (isOpeningFromCompactRef.current) pill.classList.remove('ready')
        positionPill()
        let frame
        if (isOpeningFromCompactRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            form.addEventListener('transitionend', onFormExpanded)
        } else {
            isOpeningFromCompactRef.current = false
            frame = requestAnimationFrame(() => pill.classList.add('ready'))
        }

        function onFormExpanded(ev) {
            if (ev.target !== form || ev.propertyName !== 'width') return
            // Re-measure after the form reaches its full width, then animate future moves.
            positionPill()
            pill.getBoundingClientRect()
            isOpeningFromCompactRef.current = false
            pill.classList.add('ready')
        }

        const observer = new ResizeObserver(positionPill)
        observer.observe(form)
        observer.observe(target)
        return () => {
            cancelAnimationFrame(frame)
            form.removeEventListener('transitionend', onFormExpanded)
            observer.disconnect()
        }
    }, [activeField, isMobile])

    useLayoutEffect(() => {
        const form = searchFormRef.current
        const popover = popoverRef.current
        if (!form || !popover || !popoverTarget) return

        if (!activeField) {
            popover.classList.remove('visible')
            // Keep the transition through fade-out before resetting the initial state.
            const timeout = setTimeout(() => popover.classList.remove('ready'), 200)
            return () => clearTimeout(timeout)
        }

        const panel = popoverTarget.querySelector(`[data-panel="${activeField}"]`)
        if (!panel) return

        function positionPopover() {
            // CSS transitions these measured dimensions between destination, dates, and guests.
            const formWidth = form.clientWidth
            popover.style.setProperty('--search-width', `${formWidth}px`)
            const width = panel.offsetWidth
            const height = panel.offsetHeight
            popover.style.setProperty('--popover-x', `${activeField === 'guests' ? formWidth - width : 0}px`)
            popover.style.setProperty('--popover-width', `${width}px`)
            popover.style.setProperty('--popover-height', `${height}px`)
        }

        const isOpeningFromCompact = isOpeningFromCompactRef.current
        if (isOpeningFromCompact) popover.classList.remove('ready')
        positionPopover()
        const observer = new ResizeObserver(positionPopover)
        observer.observe(form)
        observer.observe(panel)
        let frame
        if (isOpeningFromCompact) {
            popover.classList.add('visible')
            form.addEventListener('transitionend', onFormExpanded)
        } else if (!popover.classList.contains('ready')) {
            // Commit the initial position before enabling the transition.
            popover.getBoundingClientRect()
            popover.classList.add('ready')
            frame = requestAnimationFrame(() => popover.classList.add('visible'))
        } else {
            popover.classList.add('visible')
        }

        function onFormExpanded(ev) {
            if (ev.target !== form || ev.propertyName !== 'width') return
            positionPopover()
            popover.getBoundingClientRect()
            popover.classList.add('ready')
        }

        return () => {
            cancelAnimationFrame(frame)
            form.removeEventListener('transitionend', onFormExpanded)
            observer.disconnect()
        }
    }, [activeField, popoverTarget])

    function onOpenFromCompact() {
        isOpeningFromCompactRef.current = true
    }

    return { searchFormRef, pillRef, popoverRef, onOpenFromCompact }
}
