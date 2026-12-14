import PropTypes from 'prop-types'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useStaySearchAnimation } from '../../customHooks/useStaySearchAnimation'
import { getFilterFromSearchParams, getStaySearchLabels, getSearchParamsFromFilter } from '../../services/stay/stay-search.service'
import { StayDateField } from './StayDateField'
import { StayDestinationField } from './StayDestinationField'
import { StayGuestField } from './StayGuestField'
import { StayMobileSearch } from './StayMobileSearch'

export function StaySearch({ filterBy, onSearch, isMobile = false, navigationType}) {
    const [filterToEdit, setFilterToEdit] = useState(() => structuredClone(filterBy))
    const [activeField, setActiveField] = useState(null)
    const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false)
    const [popoverTarget, setPopoverTarget] = useState(null)

    const compactRef = useRef(null)
    const mobileTriggerRef = useRef(null)
    const mobileDialogRef = useRef(null)
    const restoreFocusFieldRef = useRef('')
    const { searchFormRef, pillRef, popoverRef, onOpenFromCompact } = useStaySearchAnimation(activeField, isMobile, popoverTarget)

    const { destination, bounds, checkIn, checkOut, adults, children, infants, pets } = filterToEdit
    const compactLabels = getStaySearchLabels(filterToEdit)

    const hasGuestFilter = adults + children + infants + pets > 0
    const hasSearchFilter = Boolean(destination || checkIn || hasGuestFilter)
    const compactFields = [
        { field: 'destination', label: 'Where', value: bounds ? 'Map area' : compactLabels.destination },
        { field: 'dates', label: 'When', value: compactLabels.dates },
        { field: 'guests', label: 'Who', value: compactLabels.guests },
    ]

    useEffect(() => {
        setFilterToEdit(structuredClone(filterBy))
        if (navigationType === 'POP') {
            setActiveField(null)
            setIsMobileSearchOpen(false)
        }
    }, [filterBy, navigationType])

    useEffect(() => {
        if (!isMobileSearchOpen) return
        if (!isMobile) {
            setIsMobileSearchOpen(false)
            setActiveField(null)
            return
        }

        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        return () => { document.body.style.overflow = previousOverflow }
    }, [isMobile, isMobileSearchOpen])

    useEffect(() => {
        if (activeField || !restoreFocusFieldRef.current) return
        const frame = requestAnimationFrame(() => {
            const compactSearch = compactRef.current
            if (compactSearch?.getClientRects().length) {
                compactSearch.querySelector(`[data-field="${restoreFocusFieldRef.current}"]`)?.focus()
            }
            restoreFocusFieldRef.current = ''
        })
        return () => cancelAnimationFrame(frame)
    }, [activeField])

    function onChangeFilter(update) {
        setFilterToEdit(current => ({
            ...current,
            ...(typeof update === 'function' ? update(current) : update),
        }))
    }

    function onOpenField(field) {
        restoreFocusFieldRef.current = ''
        setActiveField(field)
    }

    function onClickCompactField(ev) {
        onOpenFromCompact()
        onOpenField(ev.currentTarget.dataset.field)
    }

    function onCloseField(field) {
        restoreFocusFieldRef.current = field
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
        const searchParams = getSearchParamsFromFilter({ ...filterBy, ...filterToEdit })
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
        destination={destination}
        bounds={bounds}
        setDestination={destination => onChangeFilter({
            destination,
            bounds: null,
        })}
        isDestinationOpen={activeField === 'destination'}
        onOpenDestination={() => onOpenField('destination')}
        onCloseDestination={() => onCloseField('destination')}
        onSelectDestination={() => onOpenField('dates')}
    />
    const dateField = <StayDateField
        isMobile={isMobile}
        popoverTarget={popoverTarget}
        dateRange={{ checkIn, checkOut }}
        setDateRange={onChangeFilter}
        isCalendarOpen={activeField === 'dates'}
        onOpenCalendar={() => onOpenField('dates')}
        onCloseCalendar={() => onCloseField('dates')}
        onToggleCalendar={() => onToggleField('dates')}
    />
    const guestField = <StayGuestField
        isMobile={isMobile}
        popoverTarget={popoverTarget}
        guests={{ adults, children, infants, pets }}
        setGuests={onChangeFilter}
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

    return <>
        <div ref={compactRef} className="stay-search compact" role="search" aria-label="Find a stay">
            <img src="/icons/navigation-homes-poster.avif" alt="" />
            {compactFields.map(({ field, label, value }) => (
                <button key={field} type="button" data-field={field} aria-label={`${label}: ${value}`} onClick={onClickCompactField}>{value}</button>
            ))}
            <button type="button" data-field="destination" className="btn-search" aria-label="Open search" onClick={onClickCompactField}>
                <img src="/icons/search-white.svg" alt="" />
            </button>
        </div>
        {activeField && createPortal(
            <div className="search-backdrop" onPointerDown={ev => ev.stopPropagation()} onClick={() => onCloseField(activeField)} />,
            document.body
        )}
        {searchForm}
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
    isMobile: PropTypes.bool,
}
