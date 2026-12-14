import PropTypes from 'prop-types'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FILTER_AMENITIES, getAdvancedFilterDefaults, getFilterWithDefaultDates, getSearchParamsFromFilter } from '../../services/stay/stay-search.service'
import { stayService } from '../../services/stay'
import { getStayDuration } from '../../services/stay/util.service'

const CHIPS = [
    { label: 'Hotel', key: 'type', value: 'Hotel suite' },
    { label: 'Kitchen', key: 'amenities', value: 'Kitchen' },
    { label: 'Self check-in', key: 'amenities', value: 'Self check-in' },
    { label: '1+ bathrooms', key: 'bathrooms', value: 1 },
    { label: 'Wifi', key: 'amenities', value: 'Wifi' },
    { label: 'Free parking', key: 'amenities', value: 'Free parking' },
    { label: 'Guest favorite', key: 'label', value: 'Guest favorite' },
    { label: 'Washer', key: 'amenities', value: 'Washer' },
]
const GROUPS = [
    ['Popular', ['Kitchen', 'Wifi', 'Free parking', 'Washer', 'Heating']],
    ['Essentials', ['Air conditioning', 'Workspace']],
    ['Features', ['Pool', 'Hot tub']],
]
const MORE_AMENITIES = ['Balcony', 'Fireplace', 'Garden', 'Mountain view', 'Pets allowed', 'Sea view', 'Self check-in']
const LABELS = { Workspace: 'Dedicated workspace' }
const ICONS = { Kitchen: 'kitchen', Wifi: 'wifi', 'Free parking': 'parking', Washer: 'washer', Heating: 'heating', 'Air conditioning': 'air-conditioning', Workspace: 'workspace', Pool: 'pool', 'Hot tub': 'hot-tub', Balcony: 'balcony', Fireplace: 'flame', Garden: 'garden', 'Mountain view': 'mountain-view', 'Pets allowed': 'paw-print', 'Sea view': 'sea-view', 'Self check-in': 'self-check-in' }

function toggle(filter, key, value) {
    if (key === 'amenities') return { ...filter, amenities: filter.amenities.includes(value) ? filter.amenities.filter(item => item !== value) : [...filter.amenities, value] }
    return { ...filter, [key]: filter[key] === value ? (key === 'bathrooms' ? 0 : '') : value }
}

export function StayFilters({ filterBy, onApply }) {
    const [isOpen, setIsOpen] = useState(false)
    const [showAllAmenities, setShowAllAmenities] = useState(false)
    const [draft, setDraft] = useState(filterBy)
    const [priceRange, setPriceRange] = useState(null)
    const [isPriceLoading, setIsPriceLoading] = useState(false)
    const priceRequestRef = useRef(0)
    const triggerRef = useRef(null)
    const dialogRef = useRef(null)
    const duration = Math.max(1, getStayDuration(getFilterWithDefaultDates(draft)))
    const multiplier = draft.priceMode === 'total' ? duration : 1
    const hasPrices = priceRange?.minPrice !== null && priceRange?.maxPrice !== null && !!priceRange
    const rangeMin = hasPrices ? Math.round(priceRange.minPrice * multiplier) : 0
    const rangeMax = hasPrices ? Math.round(priceRange.maxPrice * multiplier) : 0
    const sliderFloor = Math.min(rangeMin, draft.minPrice || rangeMin, draft.maxPrice || rangeMin)
    const sliderCeiling = Math.max(rangeMax, draft.minPrice || rangeMax, draft.maxPrice || rangeMax, sliderFloor + 1)
    const sliderMin = draft.minPrice || rangeMin
    const sliderMax = draft.maxPrice || rangeMax
    const sliderSpan = sliderCeiling - sliderFloor
    const selectedStart = ((sliderMin - sliderFloor) / sliderSpan) * 1000
    const selectedEnd = ((sliderMax - sliderFloor) / sliderSpan) * 1000
    const hasInvalidPriceBounds = !!draft.minPrice && !!draft.maxPrice && draft.minPrice > draft.maxPrice

    const rangeFilter = JSON.stringify({ ...getFilterWithDefaultDates(draft), minPrice: 0, maxPrice: 0, priceMode: undefined })
    useEffect(() => {
        if (!isOpen) return
        const requestId = ++priceRequestRef.current
        let isCurrent = true
        setIsPriceLoading(true)
        setPriceRange(null)
        async function loadPriceRange() {
            try {
                const range = await stayService.getPriceRange(JSON.parse(rangeFilter))
                if (isCurrent && requestId === priceRequestRef.current) setPriceRange(range)
            } catch (err) {
                if (isCurrent && requestId === priceRequestRef.current) setPriceRange({ minPrice: null, maxPrice: null })
            } finally {
                if (isCurrent && requestId === priceRequestRef.current) setIsPriceLoading(false)
            }
        }
        loadPriceRange()
        return () => { isCurrent = false }
    }, [isOpen, rangeFilter])

    useEffect(() => {
        if (!isOpen) return
        const overflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        const frame = requestAnimationFrame(() => dialogRef.current?.querySelector('button')?.focus())
        return () => { document.body.style.overflow = overflow; cancelAnimationFrame(frame) }
    }, [isOpen])

    function close() {
        setIsOpen(false)
        requestAnimationFrame(() => triggerRef.current?.focus())
    }

    function apply(next) {
        if (next.minPrice && next.maxPrice && next.minPrice > next.maxPrice) return
        onApply(getSearchParamsFromFilter(next))
        close()
    }

    function onKeyDown(ev) {
        if (ev.key === 'Escape') { ev.preventDefault(); close(); return }
        if (ev.key !== 'Tab') return
        const controls = [...dialogRef.current.querySelectorAll('button:not(:disabled), input:not(:disabled)')]
        const first = controls[0]
        const last = controls.at(-1)
        if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus() }
        else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus() }
    }

    return <>
        <div className="stay-filters-row" aria-label="Stay filters">
            <button ref={triggerRef} type="button" className="filters-trigger" onClick={() => { setDraft(structuredClone(filterBy)); setShowAllAmenities(MORE_AMENITIES.some(item => filterBy.amenities.includes(item))); setIsOpen(true) }}>☷ <span>Filters</span></button>
            {CHIPS.map(({ label, key, value }) => {
                const selected = key === 'amenities' ? filterBy.amenities.includes(value) : filterBy[key] === value
                return <button key={label} type="button" className={selected ? 'selected' : ''} aria-pressed={selected} onClick={() => apply(toggle(filterBy, key, value))}>{label}</button>
            })}
        </div>
        {isOpen && createPortal(<div className="stay-filters-backdrop" onMouseDown={ev => { if (ev.target === ev.currentTarget) close() }}>
            <div ref={dialogRef} className="stay-filters-modal" role="dialog" aria-modal="true" aria-labelledby="stay-filters-title" onKeyDown={onKeyDown}>
                <header><h2 id="stay-filters-title">Filters</h2><button type="button" onClick={close} aria-label="Close filters">×</button></header>
                <div className="stay-filters-content">
                    <section><h3>Price</h3><div className="price-modes">{['total', 'nightly'].map(mode => <button key={mode} type="button" aria-pressed={draft.priceMode === mode} onClick={() => {
                        if (mode === draft.priceMode) return
                        const ratio = mode === 'total' ? duration : 1 / duration
                        setDraft({ ...draft, priceMode: mode, minPrice: draft.minPrice ? draft.minPrice * ratio : 0, maxPrice: draft.maxPrice ? draft.maxPrice * ratio : 0 })
                    }}>{mode === 'total' ? 'Total' : 'Nightly'}</button>)}</div>
                        <div className="price-range">
                            <svg className="price-track" viewBox="0 0 1000 2" preserveAspectRatio="none" aria-hidden="true">
                                <line x1="0" x2="1000" y1="1" y2="1" className="available" />
                                <line x1={selectedStart} x2={selectedEnd} y1="1" y2="1" className="selected" />
                            </svg>
                            <input type="range" min={sliderFloor} max={sliderCeiling} step="5" value={sliderMin} disabled={!hasPrices} aria-label="Minimum price" onChange={ev => setDraft({ ...draft, minPrice: Math.min(Number(ev.target.value), sliderMax) })} />
                            <input type="range" min={sliderFloor} max={sliderCeiling} step="5" value={sliderMax} disabled={!hasPrices} aria-label="Maximum price" onChange={ev => setDraft({ ...draft, maxPrice: Math.max(Number(ev.target.value), sliderMin) })} />
                        </div>
                        {(hasInvalidPriceBounds || isPriceLoading || !hasPrices) && <p className="price-status" role="status">{hasInvalidPriceBounds ? 'Minimum price must not exceed maximum price.' : isPriceLoading ? 'Loading prices...' : 'No prices available'}</p>}
                        <div className="price-fields">{[['minPrice', 'Minimum', sliderMin], ['maxPrice', 'Maximum', sliderMax]].map(([key, label, value]) => <div className="price-field" key={key}><span>{label}</span><output aria-label={`${label} price`}>{hasPrices ? `₪${value.toLocaleString()}` : '—'}</output></div>)}</div>
                    </section>
                    <section><h3>Rooms and beds</h3>{[['bedrooms', 'Bedrooms'], ['beds', 'Beds'], ['bathrooms', 'Bathrooms']].map(([key, label]) => <div className="room-stepper" key={key}><span>{label}</span><button type="button" aria-label={`Decrease ${label}`} disabled={!draft[key]} onClick={() => setDraft({ ...draft, [key]: draft[key] - 1 })}>−</button><output>{draft[key] || 'Any'}</output><button type="button" aria-label={`Increase ${label}`} onClick={() => setDraft({ ...draft, [key]: draft[key] + 1 })}>+</button></div>)}</section>
                    <section><h3>Amenities</h3>{GROUPS.map(([group, items]) => <div key={group}><h4>{group}</h4><div className="amenity-options">{items.filter(item => FILTER_AMENITIES.includes(item)).map(item => <button key={item} type="button" aria-pressed={draft.amenities.includes(item)} onClick={() => setDraft(toggle(draft, 'amenities', item))}><img src={`/icons/${ICONS[item]}.svg`} alt="" />{LABELS[item] || item}</button>)}</div></div>)}
                        {showAllAmenities && <div className="amenity-options more-amenities">{MORE_AMENITIES.filter(item => FILTER_AMENITIES.includes(item)).map(item => <button key={item} type="button" aria-pressed={draft.amenities.includes(item)} onClick={() => setDraft(toggle(draft, 'amenities', item))}><img src={`/icons/${ICONS[item]}.svg`} alt="" />{item}</button>)}</div>}
                        <button type="button" className="amenities-show-more" aria-expanded={showAllAmenities} onClick={() => setShowAllAmenities(current => !current)}>{showAllAmenities ? 'Show less' : 'Show more'} <span aria-hidden="true">⌄</span></button>
                    </section>
                </div>
                <footer><button type="button" onClick={() => setDraft({ ...draft, ...getAdvancedFilterDefaults() })}>Clear all</button><button type="button" disabled={hasInvalidPriceBounds} onClick={() => apply(draft)}>Show places</button></footer>
            </div>
        </div>, document.body)}
    </>
}

StayFilters.propTypes = { filterBy: PropTypes.shape({ amenities: PropTypes.arrayOf(PropTypes.string).isRequired }).isRequired, onApply: PropTypes.func.isRequired }
