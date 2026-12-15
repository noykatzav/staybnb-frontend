import PropTypes from 'prop-types'
import { useEffect, useId, useRef, useState } from 'react'
import { dateService } from '../services/date.service'
import { StayCalendar } from './header/StayCalendar'
import { StayGuestField } from './header/StayGuestField'
import { getNightCount } from '../services/stay/util.service'

export function StayOrder({
  price,
  dateRange,
  guests,
  onUpdateDateRange,
  onReserve,
  bookingButtonRef,
  isSaving = false,
  onUpdateGuests,
  blockedDates = [],
  avgRating = null,
}) {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const [activeDateField, setActiveDateField] = useState('checkIn')
  const [dateRangeToEdit, setDateRangeToEdit] = useState(
    () => structuredClone(dateRange)
  )
  const [isGuestsOpen, setIsGuestsOpen] = useState(false)

  const orderRef = useRef(null)
  const checkInRef = useRef(null)
  const triggerRef = useRef(null)
  const calendarId = useId()

  const displayedRange = isCalendarOpen ? dateRangeToEdit : dateRange

  const nightCount = getNightCount(dateRange)

  const hasDates = Number.isFinite(nightCount) && nightCount > 0
  const totalPrice = hasDates ? price * nightCount : 0
  const calendarNightCount = getNightCount(displayedRange)

  const calendarTitle = calendarNightCount > 0
    ? `${calendarNightCount} ${calendarNightCount === 1 ? 'night' : 'nights'}`
    : 'Select dates'

  const calendarSubtitle = calendarNightCount > 0
    ? `${formatCalendarDate(displayedRange.checkIn)} - ${formatCalendarDate(displayedRange.checkOut)}`
    : 'Add your travel dates for exact pricing'

  useEffect(() => {
    if (!isCalendarOpen) return

    function onDismissCalendar(ev) {
      if (orderRef.current?.contains(ev.target)) return
      setIsCalendarOpen(false)
    }

    document.addEventListener('pointerdown', onDismissCalendar)
    document.addEventListener('focusin', onDismissCalendar)

    return () => {
      document.removeEventListener('pointerdown', onDismissCalendar)
      document.removeEventListener('focusin', onDismissCalendar)
    }
  }, [isCalendarOpen])

  function onOpenCalendar(ev, field = 'checkIn') {
    setIsGuestsOpen(false)
    triggerRef.current = ev.currentTarget

    let nextField = field

    if (!displayedRange.checkIn) {
      nextField = 'checkIn'
    } else if (!isCalendarOpen && !displayedRange.checkOut) {
      nextField = 'checkOut'
    }

    setActiveDateField(nextField)

    if (!isCalendarOpen) {
      setDateRangeToEdit(structuredClone(dateRange))
    }

    setIsCalendarOpen(true)
  }

  function onCloseCalendar() {
    setIsCalendarOpen(false)
    triggerRef.current?.focus()
  }

  function onSelectDateRange(nextDateRange) {
    setDateRangeToEdit(nextDateRange)
    onUpdateDateRange(nextDateRange)

    if (!nextDateRange.checkIn || !nextDateRange.checkOut) {
      setActiveDateField('checkOut')
      return
    }

    if (activeDateField === 'checkOut') {
      onCloseCalendar()
    } else {
      setActiveDateField('checkOut')
    }
  }

  function onClearDateRange() {
    const emptyDateRange = { checkIn: '', checkOut: '' }

    setDateRangeToEdit(emptyDateRange)
    onUpdateDateRange(emptyDateRange)
    setActiveDateField('checkIn')

    triggerRef.current = checkInRef.current
    checkInRef.current?.focus()
  }

  function onChangeGuests(value) {
    const nextGuests = typeof value === 'function'
      ? value(guests)
      : value

    onUpdateGuests(nextGuests)
  }

  function onToggleGuests() {
    setIsCalendarOpen(false)
    setIsGuestsOpen(isOpen => !isOpen)
  }

  function onCloseGuests() {
    setIsGuestsOpen(false)
  }

  function formatShortDate(key) {
    if (!key) return ''

    return dateService.getDate(key).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })
  }

  function formatDate(key) {
    if (!key) return 'Add date'

    return dateService.getDate(key).toLocaleDateString('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric',
    })
  }

  function formatCalendarDate(key) {
    return dateService.getDate(key).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return (
    <aside
      ref={orderRef}
      className="stay-order"
      aria-label="Booking"
      onKeyDown={ev => {
        if (ev.key === 'Escape' && isCalendarOpen) {
          onCloseCalendar()
        }
      }}
    >
      <form className="stay-order-form" onSubmit={ev => ev.preventDefault()}>
        <h2 className={hasDates ? 'has-dates' : ''}>
          {hasDates
            ? `₪${totalPrice.toLocaleString('en-US')} total`
            : 'Add dates for prices'}
        </h2>

        {!hasDates && Number.isFinite(avgRating) && (
          <p className="mobile-order-rating">
            <img src="/icons/star.svg" alt="Rating" />
            <span>{avgRating}</span>
          </p>
        )}

        <div className={`calendar-anchor${isCalendarOpen ? ' open' : ''}`}>
          <div className="stay-order-fields">
            <div className="stay-order-dates">
              <button
                type="button"
                className={`stay-order-field btn-date${activeDateField === 'checkIn' ? ' active' : ''}`}
                aria-expanded={isCalendarOpen}
                aria-controls={calendarId}
                aria-haspopup="dialog"
                onClick={ev => onOpenCalendar(ev, 'checkIn')}
                ref={checkInRef}
              >
                <span className="mobile-date-summary">
                  {hasDates
                    ? `${formatShortDate(dateRange.checkIn)} – ${formatShortDate(dateRange.checkOut)}`
                    : 'Add dates'}
                </span>
                <span className="stay-order-label">CHECK-IN</span>
                <span
                  className={`stay-order-value${displayedRange.checkIn
                    ? ''
                    : ' stay-order-placeholder'}`}
                >
                  {formatDate(displayedRange.checkIn)}
                </span>
              </button>

              <button
                type="button"
                className={`stay-order-field stay-order-checkout btn-date${activeDateField === 'checkOut' ? ' active' : ''}`} aria-expanded={isCalendarOpen}
                aria-controls={calendarId}
                aria-haspopup="dialog"
                onClick={ev => onOpenCalendar(ev, 'checkOut')}
                disabled={isCalendarOpen && !displayedRange.checkIn}
              >
                <span className="stay-order-label">CHECKOUT</span>
                <span
                  className={`stay-order-value${displayedRange.checkOut
                    ? ''
                    : ' stay-order-placeholder'}`}
                >
                  {formatDate(displayedRange.checkOut)}
                </span>
              </button>
            </div>
            <div className={`stay-order-field stay-order-guests${isGuestsOpen ? ' open' : ''}`}>
              <span className="stay-order-label">GUESTS</span>

              <StayGuestField
                guests={guests}
                setGuests={onChangeGuests}
                isGuestsOpen={isGuestsOpen}
                onToggleGuests={onToggleGuests}
                onCloseGuests={onCloseGuests}
                minAdults={1}
              />
              <img src="/icons/chevron-down.svg" alt="" />
            </div>
          </div>

          {isCalendarOpen && (
            <div id={calendarId} className="calendar-panel">
              <div className="order-calendar-heading">
                <h2>{calendarTitle}</h2>
                <p>{calendarSubtitle}</p>
              </div>

              <StayCalendar
                dateRange={dateRangeToEdit}
                onSelectDateRange={onSelectDateRange}
                onCloseCalendar={onCloseCalendar}
                activeDateField={activeDateField}
                blockedDates={blockedDates}
              />

              <div className="calendar-actions">
                <button type="button" className="btn-clear" onClick={onClearDateRange}>Clear dates</button>
                <button type="button" className="btn-close-calendar" onClick={onCloseCalendar}>Close</button>
              </div>
            </div>
          )}
        </div>

        <button ref={bookingButtonRef} type="button" className="stay-order-button" disabled={isSaving}
          onClick={hasDates ? () => onReserve(guests) : onOpenCalendar}>
          {hasDates ? 'Reserve' : 'Check availability'}
        </button>

        {hasDates && (
          <p className="charge-note">You won&apos;t be charged yet</p>
        )}
      </form>
    </aside>
  )
}

StayOrder.propTypes = {
  price: PropTypes.number.isRequired,
  dateRange: PropTypes.shape({
    checkIn: PropTypes.string.isRequired,
    checkOut: PropTypes.string.isRequired,
  }).isRequired,
  guests: PropTypes.shape({
    adults: PropTypes.number.isRequired,
    children: PropTypes.number.isRequired,
    infants: PropTypes.number.isRequired,
    pets: PropTypes.number.isRequired,
  }).isRequired,
  onUpdateDateRange: PropTypes.func.isRequired,
  onReserve: PropTypes.func.isRequired,
  isSaving: PropTypes.bool,
  bookingButtonRef: PropTypes.object.isRequired,
  onUpdateGuests: PropTypes.func.isRequired,
  blockedDates: PropTypes.arrayOf(
    PropTypes.shape({
      checkIn: PropTypes.string.isRequired,
      checkOut: PropTypes.string.isRequired,
    })
  ),
  avgRating: PropTypes.number,
}
