import { dateService } from '../date.service'

export function getStayDuration(filterBy) {
    if (!filterBy.checkIn || !filterBy.checkOut) return 0
    
    return dateService.getDaysBetween(filterBy.checkIn, filterBy.checkOut)
}

export function getStayDateLabel({ checkIn, checkOut }, today = new Date()) {
    if (!checkIn) return 'Add dates'

    const formatDate = key => {
        const date = dateService.getDate(key)
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            ...(date.getFullYear() !== today.getFullYear() ? { year: 'numeric' } : {}),
        })
    }

    const label = formatDate(checkIn)
    if (!checkOut) return label

    const start = dateService.getDate(checkIn)
    const end = dateService.getDate(checkOut)
    const isSameMonth = start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth()
    return isSameMonth
        ? `${start.toLocaleDateString('en-US', { month: 'short' })} ${start.getDate()} - ${end.getDate()}${start.getFullYear() !== today.getFullYear() ? `, ${start.getFullYear()}` : ''}`
        : `${label} - ${formatDate(checkOut)}`
}