import PropTypes from 'prop-types'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { getFilterFromSearchParams, getStaySearchLabels, getSearchParamsFromFilter } from '../../services/stay/stay-search.service'
import { StayDateField } from './StayDateField'
import { StayDestinationField } from './StayDestinationField'
import { StayGuestField } from './StayGuestField'
import { StayMobileSearch } from './StayMobileSearch'

export function StaySearch({ filterBy, onSearch, mode, isMobile = false }) {
    const [filterToEdit, setFilterToEdit] = useState(() => structuredClone(filterBy))
    const [activeField, setActiveField] = useState(null)
    const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false)
    const [popoverTarget, setPopoverTarget] = useState(null)

    const compactRef = useRef(null)
    const searchFormRef = useRef(null)
    const pillRef = useRef(null)
    const popoverRef = useRef(null)
    const mobileTriggerRef = useRef(null)
    const mobileDialogRef = useRef(null)
    const restoreFocusFieldRef = useRef('')

    const displayedMode = activeField ? 'expanded' : mode
    const isExpanded = !isMobile && mode === 'compact' && activeField !== null
    const compactLabels = getStaySearchLabels(filterToEdit)

    const hasGuestFilter = filterToEdit.adults + filterToEdit.children + filterToEdit.infants + filterToEdit.pets > 0
    const hasSearchFilter = Boolean(filterToEdit.destination || filterToEdit.checkIn || hasGuestFilter)

    useEffect(() => {
        setFilterToEdit(structuredClone(filterBy))
        setActiveField(null)
        setIsMobileSearchOpen(false)
    }, [filterBy])

    useEffect(() => {
        if (!(isMobile && isMobileSearchOpen) && !isExpanded) return
        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        return () => { document.body.style.overflow = previousOverflow }
    }, [isMobileSearchOpen, isMobile, isExpanded])

    useEffect(() => {
        if (isMobile || !isMobileSearchOpen) return
        setIsMobileSearchOpen(false)
        setActiveField(null)
    }, [isMobile, isMobileSearchOpen])

    useEffect(() => {
        if (displayedMode !== 'compact' || !restoreFocusFieldRef.current) return
        const frame = requestAnimationFrame(() => {
            compactRef.current?.querySelector(`[data-field="${restoreFocusFieldRef.current}"]`)?.focus()
            restoreFocusFieldRef.current = ''
        })
        return () => cancelAnimationFrame(frame)
    }, [displayedMode])

    useLayoutEffect(() => {
        const form = searchFormRef.current
        const pill = pillRef.current
        if (!form || !pill) return

        if (!activeField) {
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

        positionPill()
        const frame = requestAnimationFrame(() => pill.classList.add('ready'))
        const observer = new ResizeObserver(positionPill)
        observer.observe(form)
        observer.observe(target)
        return () => {
            cancelAnimationFrame(frame)
            observer.disconnect()
        }
    }, [activeField, isMobile, displayedMode])

    useLayoutEffect(() => {
        const form = searchFormRef.current
        const popover = popoverRef.current
        if (!form || !popover || !popoverTarget) return

        if (!activeField) {
            popover.classList.remove('visible')
            const timeout = setTimeout(() => popover.classList.remove('ready'), 200)
            return () => clearTimeout(timeout)
        }

        const panel = popoverTarget.querySelector(`[data-panel="${activeField}"]`)
        if (!panel) return

        function positionPopover() {
            const formWidth = form.clientWidth
            popover.style.setProperty('--search-width', `${formWidth}px`)
            const width = panel.offsetWidth
            const height = panel.offsetHeight
            popover.style.setProperty('--popover-x', `${activeField === 'guests' ? formWidth - width : 0}px`)
            popover.style.setProperty('--popover-width', `${width}px`)
            popover.style.setProperty('--popover-height', `${height}px`)
        }

        positionPopover()
        const observer = new ResizeObserver(positionPopover)
        observer.observe(form)
        observer.observe(panel)
        let frame
        if (!popover.classList.contains('ready')) {
            popover.getBoundingClientRect()
            popover.classList.add('ready')
            frame = requestAnimationFrame(() => popover.classList.add('visible'))
        } else {
            popover.classList.add('visible')
        }

        return () => {
            cancelAnimationFrame(frame)
            observer.disconnect()
        }
    }, [activeField, popoverTarget, displayedMode])

    function onOpenField(field) {
        restoreFocusFieldRef.current = ''
        setActiveField(field)
    }

    function onCloseField(field) {
        if (mode === 'compact' && !isMobile) restoreFocusFieldRef.current = field
        setActiveField(currentField => currentField === field ? null : currentField)
    }

    function onToggleField(field) {
        if (activeField === field) onCloseField(field)
        else onOpenField(field)
    }

    function onEscapeSearch(ev) {
        if (ev.key !== 'Escape' || !activeField) return
        ev.preventDefault()
        onCloseField(activeField)
    }

    function onSubmitSearch(ev) {
        ev.preventDefault()
        restoreFocusFieldRef.current = ''
        const searchParams = getSearchParamsFromFilter(filterToEdit)
        setFilterToEdit(getFilterFromSearchParams(searchParams))
        setActiveField(null)
        setIsMobileSearchOpen(false)
        onSearch(searchParams)
    }

    function onOpenMobileSearch() {
        setFilterToEdit(structuredClone(filterBy))
        setIsMobileSearchOpen(true)
        setActiveField('destination')
    }

    function onCloseMobileSearch() {
        setFilterToEdit(structuredClone(filterBy))
        setIsMobileSearchOpen(false)
        setActiveField(null)
        mobileTriggerRef.current?.focus()
    }

    function onClearMobileSearch() {
        setFilterToEdit(getFilterFromSearchParams(new URLSearchParams()))
        setActiveField('destination')
    }

    function onMobileDialogKeyDown(ev) {
        if (ev.key === 'Escape') {
            ev.preventDefault()
            onCloseMobileSearch()
            return
        }
        if (ev.key !== 'Tab') return
        const focusable = [...mobileDialogRef.current.querySelectorAll('button:not(:disabled), input:not(:disabled), a[href]')]
            .filter(element => element.getClientRects().length)
        if (!focusable.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (ev.shiftKey && document.activeElement === first) {
            ev.preventDefault()
            last.focus()
        } else if (!ev.shiftKey && document.activeElement === last) {
            ev.preventDefault()
            first.focus()
        }
    }

    const destinationField = <StayDestinationField
        isMobile={isMobile}
        popoverTarget={popoverTarget}
        destination={filterToEdit.destination}
        setDestination={destination => setFilterToEdit(current => ({ ...current, destination }))}
        isDestinationOpen={activeField === 'destination'}
        onOpenDestination={() => onOpenField('destination')}
        onCloseDestination={() => onCloseField('destination')}
        onSelectDestination={() => onOpenField('dates')}
    />
    const dateField = <StayDateField
        isMobile={isMobile}
        popoverTarget={popoverTarget}
        dateRange={{ checkIn: filterToEdit.checkIn, checkOut: filterToEdit.checkOut }}
        setDateRange={range => setFilterToEdit(current => ({ ...current, ...range }))}
        isCalendarOpen={activeField === 'dates'}
        onOpenCalendar={() => onOpenField('dates')}
        onCloseCalendar={() => onCloseField('dates')}
        onToggleCalendar={() => onToggleField('dates')}
    />
    const guestField = <StayGuestField
        isMobile={isMobile}
        popoverTarget={popoverTarget}
        guests={{ adults: filterToEdit.adults, children: filterToEdit.children, infants: filterToEdit.infants, pets: filterToEdit.pets }}
        setGuests={update => setFilterToEdit(current => ({ ...current, ...(typeof update === 'function' ? update(current) : update) }))}
        isGuestsOpen={activeField === 'guests'}
        onCloseGuests={() => onCloseField('guests')}
        onToggleGuests={() => onToggleField('guests')}
    />

    if (isMobile) return <StayMobileSearch
        compactLabels={compactLabels}
        hasSearchFilter={hasSearchFilter}
        hasGuestFilter={hasGuestFilter}
        activeField={activeField}
        isOpen={isMobileSearchOpen}
        triggerRef={mobileTriggerRef}
        dialogRef={mobileDialogRef}
        destinationField={destinationField}
        dateField={dateField}
        guestField={guestField}
        onOpenSearch={onOpenMobileSearch}
        onCloseSearch={onCloseMobileSearch}
        onClearSearch={onClearMobileSearch}
        onSelectField={onOpenField}
        onSubmitSearch={onSubmitSearch}
        onDialogKeyDown={onMobileDialogKeyDown}
    />

    const searchForm = <form ref={searchFormRef} className={`stay-search${activeField ? ' open' : ''}`} role="search" aria-label="Find a stay" onSubmit={onSubmitSearch} onKeyDown={onEscapeSearch}>
        <div ref={pillRef} className="search-pill" aria-hidden="true" />
        {destinationField}
        {dateField}
        <div className="guest-search">
            {guestField}
            <button type="submit" className="btn-search" aria-label="Search">
                <img src="/icons/search-white.svg" alt="" />
                <span>Search</span>
            </button>
        </div>
        <div ref={popoverRef} className="search-popover">
            <div ref={setPopoverTarget} className="content" />
        </div>
    </form>

    if (mode !== 'compact') return searchForm

    return <>
        {displayedMode === 'compact' && (
            <div ref={compactRef} className="stay-search compact" role="search" aria-label="Find a stay">
                <img src="/icons/navigation-homes-poster.avif" alt="" />
                <button type="button" data-field="destination" aria-label={`Where: ${compactLabels.destination}`} onClick={() => onOpenField('destination')}>{compactLabels.destination}</button>
                <button type="button" data-field="dates" aria-label={`When: ${compactLabels.dates}`} onClick={() => onOpenField('dates')}>{compactLabels.dates}</button>
                <button type="button" data-field="guests" aria-label={`Who: ${compactLabels.guests}`} onClick={() => onOpenField('guests')}>{compactLabels.guests}</button>
                <button type="button" className="btn-search" aria-label="Open search" onClick={() => onOpenField('destination')}>
                    <img src="/icons/search-white.svg" alt="" />
                </button>
            </div>
        )}
        {isExpanded && <div className="search-backdrop" onPointerDown={ev => ev.stopPropagation()} onClick={() => onCloseField(activeField)} />}
        {isExpanded && searchForm}
    </>
}

StaySearch.propTypes = {
    filterBy: PropTypes.shape({
        destination: PropTypes.string.isRequired,
        checkIn: PropTypes.string.isRequired,
        checkOut: PropTypes.string.isRequired,
        adults: PropTypes.number.isRequired,
        children: PropTypes.number.isRequired,
        infants: PropTypes.number.isRequired,
        pets: PropTypes.number.isRequired,
    }).isRequired,
    onSearch: PropTypes.func.isRequired,
    mode: PropTypes.oneOf(['expanded', 'compact']).isRequired,
    isMobile: PropTypes.bool,
}
