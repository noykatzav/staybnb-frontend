import PropTypes from 'prop-types'
import { useEffect, useRef, useState } from 'react'
import { dateService } from '../../services/date.service'
import { StayCalendarMonth } from './StayCalendarMonth'
import { hasBlockedDates } from '../../services/stay/util.service'

export function StayCalendar({ dateRange, onSelectDateRange, onCloseCalendar, activeDateField, isActive = true, blockedDates = [], }) {
    const { getDateKey, getDate, addDays, addMonths, getMonthStart } = dateService
    const todayKey = getDateKey(new Date())
    const initialDate = dateRange.checkIn && dateRange.checkIn >= todayKey ? dateRange.checkIn : todayKey
    const [month, setMonth] = useState(() => getMonthStart(getDate(initialDate)))
    const [focusedDate, setFocusedDate] = useState(initialDate)
    const [previewDate, setPreviewDate] = useState('')
    const [isMovingBackward, setIsMovingBackward] = useState(false)
    // Below 750px
    const [isCompact, setIsCompact] = useState(() => window.matchMedia('(width < 750px)').matches)
    const calendarRef = useRef(null)
    const shouldFocusDate = useRef(true)
    const shouldScrollDate = useRef(false)
    const monthCount = isCompact ? 1 : 2
    const firstMonthKey = getDateKey(month)
    const currentMonthKey = getDateKey(getMonthStart(getDate(todayKey)))
    const monthLabel = month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

    useEffect(() => {
        // Below 750px
        const media = window.matchMedia('(width < 750px)')
        function onResizeCalendar(ev) {
            setIsCompact(ev.matches)
        }
        media.addEventListener('change', onResizeCalendar)
        return () => media.removeEventListener('change', onResizeCalendar)
    }, [])

    useEffect(() => {
        if (isActive) shouldFocusDate.current = true
    }, [isActive])

    useEffect(() => {
        if (!isActive) return
        if (!shouldFocusDate.current) return
        const dateBtn = calendarRef.current?.querySelector(`[data-date="${focusedDate}"]`)
        dateBtn?.focus({ preventScroll: true })
        if (shouldScrollDate.current) dateBtn?.scrollIntoView({ block: 'nearest' })
        shouldFocusDate.current = false
        shouldScrollDate.current = false
    }, [focusedDate, month, isCompact, isActive])

    useEffect(() => {
        const focusedMonth = getMonthStart(getDate(focusedDate))
        if (focusedMonth < month || focusedMonth >= addMonths(month, monthCount)) {
            setFocusedDate(firstMonthKey < todayKey ? todayKey : firstMonthKey)
        }
    }, [isCompact, month, monthCount, focusedDate, firstMonthKey, todayKey, getDate, getMonthStart, addMonths])

    function isDateUnavailable(key) {
        const isChoosingCheckOut = dateRange.checkIn && (
            activeDateField === 'checkOut' ||
            (!activeDateField && !dateRange.checkOut)
        )

        if (
            isChoosingCheckOut &&
            key > dateRange.checkIn &&
            !hasBlockedDates(dateRange.checkIn, key, blockedDates)
        ) {
            return false
        }

        return blockedDates.some(range =>
            key >= range.checkIn && key < range.checkOut
        )
    }

    function onSelectDate(key) {
        if (key < todayKey || isDateUnavailable(key)) return
        setPreviewDate('')

        if (activeDateField === 'checkIn') {
            onSelectDateRange({
                checkIn: key,
                checkOut:
                    dateRange.checkOut > key &&
                        !hasBlockedDates(key, dateRange.checkOut, blockedDates)
                        ? dateRange.checkOut
                        : '',
            })
            return
        }

        if (
            dateRange.checkIn &&
            key > dateRange.checkIn &&
            hasBlockedDates(dateRange.checkIn, key, blockedDates)
        ) {
            onSelectDateRange({ checkIn: key, checkOut: '' })
            return
        }

        if (
            activeDateField === 'checkOut' &&
            dateRange.checkIn &&
            key > dateRange.checkIn
        ) {
            onSelectDateRange({ ...dateRange, checkOut: key })
            return
        }

        if (!dateRange.checkIn || dateRange.checkOut || key <= dateRange.checkIn) {
            onSelectDateRange({ checkIn: key, checkOut: '' })
        } else {
            onSelectDateRange({ ...dateRange, checkOut: key })
        }
    }

    function onFocusDate(key) {
        setFocusedDate(key)
        onPreviewDate(key)
    }

    function onPreviewDate(key) {
        const crossesBlockedDates =
            dateRange.checkIn &&
            key > dateRange.checkIn &&
            hasBlockedDates(dateRange.checkIn, key, blockedDates)

        if (
            !key ||
            key < todayKey ||
            isDateUnavailable(key) ||
            crossesBlockedDates
        ) {
            setPreviewDate('')
            return
        }

        setPreviewDate(key)
    }

    function onChangeMonth(count) {
        const nextMonth = addMonths(month, count)
        setIsMovingBackward(count < 0)
        setMonth(nextMonth)
        setFocusedDate(getDateKey(nextMonth) < todayKey ? todayKey : getDateKey(nextMonth))
        setPreviewDate('')
    }

    function onNavigateDate(ev, date) {
        let nextDate
        switch (ev.key) {
            case 'ArrowLeft': nextDate = addDays(date, -1)
                break
            case 'ArrowRight': nextDate = addDays(date, 1)
                break
            case 'ArrowUp': nextDate = addDays(date, -7)
                break
            case 'ArrowDown': nextDate = addDays(date, 7)
                break
            case 'Home': nextDate = addDays(date, -date.getDay())
                break
            case 'End': nextDate = addDays(date, 6 - date.getDay())
                break
            case 'PageUp': nextDate = addMonths(date, -1)
                break
            case 'PageDown': nextDate = addMonths(date, 1)
                break
            default: return
        }
        ev.preventDefault()
        const dateKey = getDateKey(nextDate)
        const nextKey = dateKey < todayKey ? todayKey : dateKey
        const nextMonth = getMonthStart(getDate(nextKey))
        if (nextMonth < month || nextMonth >= addMonths(month, monthCount)) {
            setIsMovingBackward(nextMonth < month)
            setMonth(nextMonth)
        }
        shouldFocusDate.current = true
        shouldScrollDate.current = true
        setFocusedDate(nextKey)
    }

    function formatDate(key) {
        return getDate(key).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    }

    function onCalendarKeyDown(ev) {
        if (ev.key !== 'Escape') return
        ev.stopPropagation()
        onCloseCalendar()
    }

    let selectionLabel = 'Choose your check-in date.'
    if (dateRange.checkOut) {
        selectionLabel = `Check-in ${formatDate(dateRange.checkIn)}. Check-out ${formatDate(dateRange.checkOut)}.`
    } else if (dateRange.checkIn) {
        selectionLabel = `Check-in ${formatDate(dateRange.checkIn)}. Choose a check-out date.`
    }

    return (
        <div
            ref={calendarRef}
            className="stay-calendar"
            role="dialog"
            aria-label="Choose stay dates"
            onKeyDown={onCalendarKeyDown}
        >
            <div className="calendar-heading">
                <h2>Choose your dates</h2>
            </div>
            <div className="calendar-body">
                <div className="month-navigation">
                    <button type="button" className="btn-previous" disabled={firstMonthKey <= currentMonthKey} onClick={() => onChangeMonth(-1)} aria-label="Previous month">
                        <img src="/icons/chevron-right.svg" alt="" />
                    </button>
                    <button type="button" onClick={() => onChangeMonth(1)} aria-label="Next month">
                        <img src="/icons/chevron-right.svg" alt="" />
                    </button>
                </div>
                <div key={firstMonthKey} className={`months${isMovingBackward ? ' backward' : ''}`}>
                    {Array.from({ length: monthCount }, (_, idx) => {
                        const displayedMonth = addMonths(month, idx)
                        return <StayCalendarMonth
                            key={getDateKey(displayedMonth)}
                            month={displayedMonth}
                            todayKey={todayKey}
                            dateRange={dateRange}
                            previewDate={previewDate}
                            focusedDate={focusedDate}
                            onFocusDate={onFocusDate}
                            onPreviewDate={onPreviewDate}
                            onSelectDate={onSelectDate}
                            onNavigateDate={onNavigateDate}
                            isDateUnavailable={isDateUnavailable}
                        />
                    })}
                </div>
                <p className="selection-hint" aria-live="polite" aria-atomic="true">{selectionLabel}</p>
            </div>
            <span className="announcement" role="status">Showing {monthLabel}{!isCompact && ` and ${addMonths(month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`}</span>
        </div>
    )
}

StayCalendar.propTypes = {
    dateRange: PropTypes.shape({ checkIn: PropTypes.string.isRequired, checkOut: PropTypes.string.isRequired }).isRequired,
    onSelectDateRange: PropTypes.func.isRequired,
    onCloseCalendar: PropTypes.func.isRequired,
    activeDateField: PropTypes.oneOf(['checkIn', 'checkOut']),
    isActive: PropTypes.bool,
    blockedDates: PropTypes.arrayOf(
        PropTypes.shape({
            checkIn: PropTypes.string.isRequired,
            checkOut: PropTypes.string.isRequired,
        })
    ),
}
