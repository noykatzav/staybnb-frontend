import PropTypes from 'prop-types'
import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { changeGuestCount, getStayGuestLabel } from '../../services/stay/stay-search.service'
import { StayClearButton } from './StayClearButton'

const GUEST_ROWS = [
    { key: 'adults', label: 'Adults', hint: 'Ages 13 or above' },
    { key: 'children', label: 'Children', hint: 'Ages 2–12' },
    { key: 'infants', label: 'Infants', hint: 'Under 2' },
    { key: 'pets', label: 'Pets', hint: 'Bringing a pet?' },
]

export function StayGuestField({ guests, setGuests, isGuestsOpen, onCloseGuests, onToggleGuests, minAdults = 0, isMobile = false, popoverTarget = null }) {
    const fieldRef = useRef(null)
    const triggerRef = useRef(null)
    const panelRef = useRef(null)
    const panelId = useId()
    const summary = getStayGuestLabel(guests)
    const hasGuests = Object.values(guests).some(Boolean)

    useEffect(() => {
        if (isGuestsOpen) triggerRef.current?.focus()
    }, [isGuestsOpen])

    useEffect(() => {
        if (!isGuestsOpen) return

        function onDismissGuests(ev) {
            const isInsideField = fieldRef.current?.contains(ev.target)
            const isInsidePanel = panelRef.current?.contains(ev.target)
            const isInsideForm = fieldRef.current?.closest('form')?.contains(ev.target)

            if (isInsideField || isInsidePanel || isInsideForm) return

            onCloseGuests()
        }

        document.addEventListener('pointerdown', onDismissGuests)
        document.addEventListener('focusin', onDismissGuests)

        return () => {
            document.removeEventListener('pointerdown', onDismissGuests)
            document.removeEventListener('focusin', onDismissGuests)
        }
    }, [isGuestsOpen, onCloseGuests])

    function onChangeGuest(key, change) {
        setGuests(current => {
            const nextGuests = changeGuestCount(current, key, change)

            if (nextGuests.adults < minAdults) return current

            return nextGuests
        })
    }

    function onCloseWithFocus() {
        onCloseGuests()
        triggerRef.current?.focus()
    }

    function onGuestsKeyDown(ev) {
        if (ev.key !== 'Escape' || !isGuestsOpen) return
        ev.stopPropagation()
        onCloseWithFocus()
    }

    function onClearGuests() {
        setGuests({
            adults: minAdults,
            children: 0,
            infants: 0,
            pets: 0,
        })
    }

    const panel = (
        <div
            ref={panelRef}
            id={panelId}
            className="guest-panel"
            role="dialog"
            aria-label="Choose guests"
        >
            {GUEST_ROWS.map(({ key, label, hint }) => {
                const isDecrementDisabled =
                    guests[key] <= (key === 'adults' ? minAdults : 0) ||
                    (key === 'adults' && guests.adults === 1 && guests.children > 0)

                const isIncrementDisabled = key === 'adults' || key === 'children'
                    ? guests.adults + guests.children >= 16 ||
                        (key === 'children' && guests.adults === 0 && guests.children === 15)
                    : guests[key] >= 5

                return (
                    <div className="guest-row" key={key}>
                        <div className="guest-label">
                            <strong>{label}</strong>
                            <span>{hint}</span>
                        </div>

                        <div className="counter">
                            <button
                                type="button"
                                aria-label={`Remove ${label.toLowerCase()}`}
                                disabled={isDecrementDisabled}
                                onClick={() => onChangeGuest(key, -1)}
                            >
                                −
                            </button>

                            <output aria-label={label}>{guests[key]}</output>

                            <button
                                type="button"
                                aria-label={`Add ${label.toLowerCase()}`}
                                disabled={isIncrementDisabled}
                                onClick={() => onChangeGuest(key, 1)}
                            >
                                +
                            </button>
                        </div>
                    </div>
                )
            })}
        </div>
    )

    return (
        <div
            ref={fieldRef}
            className={`stay-guest-field${isGuestsOpen ? ' active' : ''}${hasGuests ? ' selected' : ''}`}
            onKeyDown={onGuestsKeyDown}
        >
            <button
                ref={triggerRef}
                type="button"
                className="guests"
                aria-expanded={isGuestsOpen}
                aria-controls={panelId}
                aria-haspopup="dialog"
                onClick={onToggleGuests}
            >
                <span>Who</span>
                <span>{summary}</span>
            </button>

            {hasGuests && isGuestsOpen && (
                <StayClearButton
                    label="Clear guests"
                    onClick={onClearGuests}
                />
            )}

            {(isMobile || !popoverTarget) && isGuestsOpen && panel}

            {!isMobile && popoverTarget && createPortal(
                <div
                    className={`stay-guest-field popover-panel${isGuestsOpen ? ' active' : ''}`}
                    data-panel="guests"
                    aria-hidden={!isGuestsOpen}
                    inert={isGuestsOpen ? undefined : ''}
                >
                    {panel}
                </div>,
                popoverTarget
            )}
        </div>
    )
}

StayGuestField.propTypes = {
    guests: PropTypes.shape({
        adults: PropTypes.number.isRequired,
        children: PropTypes.number.isRequired,
        infants: PropTypes.number.isRequired,
        pets: PropTypes.number.isRequired,
    }).isRequired,
    setGuests: PropTypes.func.isRequired,
    isGuestsOpen: PropTypes.bool.isRequired,
    onCloseGuests: PropTypes.func.isRequired,
    onToggleGuests: PropTypes.func.isRequired,
    minAdults: PropTypes.number,
    isMobile: PropTypes.bool,
    popoverTarget: PropTypes.object,
}