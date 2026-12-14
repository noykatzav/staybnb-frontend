import PropTypes from 'prop-types'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FILTER_AMENITIES, getAdvancedFilterDefaults, getSearchParamsFromFilter } from '../../services/stay/stay-search.service'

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
const DEFAULT_PRICE = { minPrice: 0, maxPrice: 1800 }
const ICONS = { Kitchen: 'kitchen', Wifi: 'wifi', 'Free parking': 'parking', Washer: 'washer', Heating: 'heating', 'Air conditioning': 'air-conditioning', Workspace: 'workspace', Pool: 'pool', 'Hot tub': 'hot-tub', Balcony: 'balcony', Fireplace: 'flame', Garden: 'garden', 'Mountain view': 'mountain-view', 'Pets allowed': 'paw-print', 'Sea view': 'sea-view', 'Self check-in': 'self-check-in' }

function toggle(filter, key, value) {
    if (key === 'amenities') return { ...filter, amenities: filter.amenities.includes(value) ? filter.amenities.filter(item => item !== value) : [...filter.amenities, value] }
    return { ...filter, [key]: filter[key] === value ? (key === 'bathrooms' ? 0 : '') : value }
}

export function StayFilters({ filterBy, onApply }) {
    const [isOpen, setIsOpen] = useState(false)
    const [showAllAmenities, setShowAllAmenities] = useState(false)
    const [draft, setDraft] = useState(filterBy)
    const triggerRef = useRef(null)
    const dialogRef = useRef(null)
    const priceCeiling = DEFAULT_PRICE.maxPrice
    const visibleMinPrice = draft.minPrice
    const sliderMin = Math.min(visibleMinPrice, priceCeiling)
    const sliderMax = Math.min(draft.maxPrice || DEFAULT_PRICE.maxPrice, priceCeiling)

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
        const price = next.minPrice || next.maxPrice
            ? { minPrice: next.minPrice, maxPrice: next.maxPrice || DEFAULT_PRICE.maxPrice }
            : {}
        onApply(getSearchParamsFromFilter({ ...next, ...price }))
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
                    <section><h3>Price</h3><div className="price-modes">{['total', 'nightly'].map(mode => <button key={mode} type="button" aria-pressed={draft.priceMode === mode} onClick={() => setDraft({ ...draft, priceMode: mode })}>{mode === 'total' ? 'Total' : 'Nightly'}</button>)}</div>
                        <div className="price-range">
                            <div className="price-track" />
                            <input type="range" min="0" max={priceCeiling} value={sliderMin} aria-label="Minimum price" onChange={ev => setDraft({ ...draft, minPrice: Math.min(Number(ev.target.value), sliderMax) })} />
                            <input type="range" min="0" max={priceCeiling} value={sliderMax} aria-label="Maximum price" onChange={ev => setDraft({ ...draft, maxPrice: Math.max(Number(ev.target.value), sliderMin) })} />
                        </div>
                        <div className="price-fields">{[['minPrice', 'Minimum'], ['maxPrice', 'Maximum']].map(([key, label]) => <label key={key}>{label}<span>₪ <input type="number" min="0" inputMode="numeric" value={key === 'minPrice' ? visibleMinPrice : (draft[key] || DEFAULT_PRICE[key])} onChange={ev => { setDraft({ ...draft, [key]: ev.target.value === '' ? 0 : Math.max(0, Number(ev.target.value) || 0) }) }} /></span></label>)}</div>
                    </section>
                    <section><h3>Rooms and beds</h3>{[['bedrooms', 'Bedrooms'], ['beds', 'Beds'], ['bathrooms', 'Bathrooms']].map(([key, label]) => <div className="room-stepper" key={key}><span>{label}</span><button type="button" aria-label={`Decrease ${label}`} disabled={!draft[key]} onClick={() => setDraft({ ...draft, [key]: draft[key] - 1 })}>−</button><output>{draft[key] || 'Any'}</output><button type="button" aria-label={`Increase ${label}`} onClick={() => setDraft({ ...draft, [key]: draft[key] + 1 })}>+</button></div>)}</section>
                    <section><h3>Amenities</h3>{GROUPS.map(([group, items]) => <div key={group}><h4>{group}</h4><div className="amenity-options">{items.filter(item => FILTER_AMENITIES.includes(item)).map(item => <button key={item} type="button" aria-pressed={draft.amenities.includes(item)} onClick={() => setDraft(toggle(draft, 'amenities', item))}><img src={`/icons/${ICONS[item]}.svg`} alt="" />{LABELS[item] || item}</button>)}</div></div>)}
                        {showAllAmenities && <div className="amenity-options more-amenities">{MORE_AMENITIES.filter(item => FILTER_AMENITIES.includes(item)).map(item => <button key={item} type="button" aria-pressed={draft.amenities.includes(item)} onClick={() => setDraft(toggle(draft, 'amenities', item))}><img src={`/icons/${ICONS[item]}.svg`} alt="" />{item}</button>)}</div>}
                        <button type="button" className="amenities-show-more" aria-expanded={showAllAmenities} onClick={() => setShowAllAmenities(current => !current)}>{showAllAmenities ? 'Show less' : 'Show more'} <span aria-hidden="true">⌄</span></button>
                    </section>
                </div>
                <footer><button type="button" onClick={() => setDraft({ ...draft, ...getAdvancedFilterDefaults() })}>Clear all</button><button type="button" onClick={() => apply(draft)}>Show places</button></footer>
            </div>
        </div>, document.body)}
    </>
}

StayFilters.propTypes = { filterBy: PropTypes.shape({ amenities: PropTypes.arrayOf(PropTypes.string).isRequired }).isRequired, onApply: PropTypes.func.isRequired }
