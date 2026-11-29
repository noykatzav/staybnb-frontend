import PropTypes from 'prop-types'
import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { getStayDateLabel } from '../../services/stay/stay-search.service'
import { StayCalendar } from './StayCalendar'

export function StayDateField({ dateRange, setDateRange, isCalendarOpen, onOpenCalendar, onCloseCalendar, onToggleCalendar, isMobile = false, popoverTarget = null }) {
    const datesRef = useRef(null)
    const calendarRef = useRef(null)
    const triggerRef = useRef(null)
    const calendarId = useId()

    useEffect(() => {
        if (!isCalendarOpen) return
        function onDismissCalendar(ev) {
            if (datesRef.current?.closest('form')?.contains(ev.target) || calendarRef.current?.contains(ev.target)) return
            onCloseCalendar()
        }
        document.addEventListener('pointerdown', onDismissCalendar)
        document.addEventListener('focusin', onDismissCalendar)
        return () => {
            document.removeEventListener('pointerdown', onDismissCalendar)
            document.removeEventListener('focusin', onDismissCalendar)
        }
    }, [isCalendarOpen, onCloseCalendar])

    function onCloseWithFocus() {
        onCloseCalendar()
        triggerRef.current?.focus()
    }

    function onClearDateRange() {
        setDateRange({ checkIn: '', checkOut: '' })
        onOpenCalendar()
        triggerRef.current?.focus()
    }

    const dateLabel = getStayDateLabel(dateRange)
    const panel = <div ref={calendarRef} id={calendarId} className="calendar-panel">
        <StayCalendar dateRange={dateRange} onSelectDateRange={setDateRange} onCloseCalendar={onCloseWithFocus} isActive={isCalendarOpen} />
    </div>

    return (
        <div className="stay-date-field">
            <div
                ref={datesRef}
                className={`date-field${isCalendarOpen ? ' active' : ''}${dateRange.checkIn ? ' selected' : ''}`}
                onKeyDown={ev => {
                    if (ev.key === 'Escape' && isCalendarOpen) {
                        ev.stopPropagation()
                        onCloseWithFocus()
                    }
                }}
            >
                <button
                    ref={triggerRef}
                    type="button"
                    className="dates"
                    aria-expanded={isCalendarOpen}
                    aria-controls={calendarId}
                    aria-haspopup="dialog"
                    onClick={onToggleCalendar}
                >
                    <span>When</span>
                    <span>{dateLabel}</span>
                </button>
                {dateRange.checkIn && isCalendarOpen && (
                    <button type="button" className="btn-clear-dates" onClick={onClearDateRange} aria-label="Clear dates">
                        <img src="/icons/close.svg" alt="" />
                    </button>
                )}
            </div>
            {isMobile && isCalendarOpen && panel}
            {!isMobile && popoverTarget && createPortal(
                <div className={`stay-date-field popover-panel${isCalendarOpen ? ' active' : ''}`} data-panel="dates" aria-hidden={!isCalendarOpen} inert={isCalendarOpen ? undefined : ''}>
                    {panel}
                </div>, popoverTarget
            )}
        </div>
    )
}

StayDateField.propTypes = {
    dateRange: PropTypes.shape({ checkIn: PropTypes.string.isRequired, checkOut: PropTypes.string.isRequired }).isRequired,
    setDateRange: PropTypes.func.isRequired,
    isCalendarOpen: PropTypes.bool.isRequired,
    onOpenCalendar: PropTypes.func.isRequired,
    onCloseCalendar: PropTypes.func.isRequired,
    onToggleCalendar: PropTypes.func.isRequired,
    isMobile: PropTypes.bool,
    popoverTarget: PropTypes.object,
}
