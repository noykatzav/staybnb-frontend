import PropTypes from 'prop-types'
import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { StayClearButton } from './StayClearButton'

const DESTINATIONS = [
    { city: 'Copenhagen', country: 'Denmark', image: 'copenhagen.avif' },
    { city: 'London', country: 'United Kingdom', image: 'london.avif' },
    { city: 'Paris', country: 'France', image: 'paris.avif' },
    { city: 'Berlin', country: 'Germany', image: 'berlin.avif' },
    { city: 'Barcelona', country: 'Spain', image: 'barcelona.avif' },
    { city: 'Lisbon', country: 'Portugal', image: 'lisbon.avif' },
    { city: 'Aalborg', country: 'Denmark', image: 'aalborg.webp' },
    { city: 'Aarhus', country: 'Denmark', image: 'aarhus.avif' },
    { city: 'Athens', country: 'Greece', image: 'athens.avif' },
    { city: 'Bucharest', country: 'Romania', image: 'bucharest.avif' },
    { city: 'Budapest', country: 'Hungary', image: 'budapest.avif' },
    { city: 'Gothenburg', country: 'Sweden', image: 'gothenburg.avif' },
    { city: 'Istanbul', country: 'Turkey', image: 'istanbul.webp' },
    { city: 'Malmo', country: 'Sweden', image: 'malmo.webp' },
    { city: 'Odense', country: 'Denmark', image: 'odense.webp' },
    { city: 'Oslo', country: 'Norway', image: 'oslo.avif' },
    { city: 'Prague', country: 'Czechia', image: 'prague.avif' },
    { city: 'Rome', country: 'Italy', image: 'rome.avif' },
    { city: 'Stockholm', country: 'Sweden', image: 'stockholm.avif' },
    { city: 'Vienna', country: 'Austria', image: 'vienna.avif' },
]

export function StayDestinationField({ destination, bounds, setDestination, isDestinationOpen, onOpenDestination, onCloseDestination, onSelectDestination, isMobile = false, popoverTarget = null }) {
    const fieldRef = useRef(null)
    const inputRef = useRef(null)
    const panelId = useId()
    const query = destination.trim().toLocaleLowerCase()
    const suggestions = (query
        ? DESTINATIONS.filter(({ city, country }) => `${city} ${country}`.toLocaleLowerCase().includes(query))
        : DESTINATIONS).slice(0, 6)
    const displayValue = bounds && !destination ? 'Map area' : destination

    useEffect(() => {
        if (isDestinationOpen) inputRef.current?.focus({ preventScroll: true })
    }, [isDestinationOpen])

    useEffect(() => {
        if (!isDestinationOpen) return
        function onDismissDestination(ev) {
            if (!fieldRef.current?.closest('form')?.contains(ev.target)) onCloseDestination()
        }
        document.addEventListener('pointerdown', onDismissDestination)
        document.addEventListener('focusin', onDismissDestination)
        return () => {
            document.removeEventListener('pointerdown', onDismissDestination)
            document.removeEventListener('focusin', onDismissDestination)
        }
    }, [isDestinationOpen, onCloseDestination])

    function onCloseWithFocus() {
        inputRef.current?.focus({ preventScroll: true })
        onCloseDestination()
    }

    function onChooseDestination(city) {
        setDestination(city)
        onSelectDestination()
    }

    function onClearDestination() {
        setDestination('')
        inputRef.current?.focus({ preventScroll: true })
        onOpenDestination()
    }

    function onDestinationKeyDown(ev) {
        if (ev.key !== 'Escape' || !isDestinationOpen) return
        ev.preventDefault()
        ev.stopPropagation()
        onCloseWithFocus()
    }

    function onChangeDestination(ev) {
        setDestination(ev.target.value)
        onOpenDestination()
    }

    const panel = (
        <div id={panelId} className="destination-panel" role="region" aria-label="Suggested destinations">
            <h3>Suggested destinations</h3>
            {suggestions.length ? (
                <ul>
                    {suggestions.map(({ city, country, image }) => (
                        <li key={city}>
                            <button type="button" onClick={() => onChooseDestination(city)}>
                                <img src={`/icons/destination-${image}`} alt="" />
                                <span className="place">
                                    <strong>{city}</strong>
                                    <span>{country}</span>
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            ) : <p>No destinations found</p>}
        </div>
    )

    return (
        <div
            ref={fieldRef}
            className={`stay-destination-field${isDestinationOpen ? ' active' : ''}`}
            onKeyDown={onDestinationKeyDown}
        >
            <label className={`destination${(destination || bounds) && isDestinationOpen ? ' selected' : ''}`}>
                <span>Where</span>
                <input
                    ref={inputRef}
                    type="search"
                    name="destination"
                    value={displayValue}
                    onChange={onChangeDestination}
                    onFocus={onOpenDestination}
                    onClick={onOpenDestination}
                    placeholder="Search destinations"
                    autoComplete="off"
                    aria-expanded={isDestinationOpen}
                    aria-controls={isDestinationOpen ? panelId : undefined}
                />
            </label>
            {destination && isDestinationOpen && (
                <StayClearButton label="Clear destination" onClick={onClearDestination} />
            )}
            {isMobile && isDestinationOpen && panel}
            {!isMobile && popoverTarget && createPortal(
                <div className={`stay-destination-field popover-panel${isDestinationOpen ? ' active' : ''}`} data-panel="destination" aria-hidden={!isDestinationOpen} inert={isDestinationOpen ? undefined : ''}>
                    {panel}
                </div>, popoverTarget
            )}
        </div>
    )
}

StayDestinationField.propTypes = {
    destination: PropTypes.string.isRequired,
    bounds: PropTypes.object,
    setDestination: PropTypes.func.isRequired,
    isDestinationOpen: PropTypes.bool.isRequired,
    onOpenDestination: PropTypes.func.isRequired,
    onCloseDestination: PropTypes.func.isRequired,
    onSelectDestination: PropTypes.func.isRequired,
    isMobile: PropTypes.bool,
    popoverTarget: PropTypes.object,
}
