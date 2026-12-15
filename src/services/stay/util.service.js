import { dateService } from '../date.service.js'

export function getStayDuration(filterBy) {
    if (!filterBy.checkIn || !filterBy.checkOut) return 0
    
    return dateService.getDaysBetween(filterBy.checkIn, filterBy.checkOut)
}

export function getHostingDuration(hostingSince, today = new Date()) {
    if (!hostingSince) return ''

    const startDate = new Date(`${hostingSince}T00:00:00`)

    if (Number.isNaN(startDate.getTime()) || startDate > today) return ''

    let months = (today.getFullYear() - startDate.getFullYear()) * 12
        + today.getMonth() - startDate.getMonth()

    const lastDayOfMonth = new Date(
        today.getFullYear(),
        today.getMonth() + 1,
        0
    ).getDate()

    const anniversaryDay = Math.min(startDate.getDate(), lastDayOfMonth)

    if (today.getDate() < anniversaryDay) months--

    if (months === 0) return 'New host'

    if (months < 12) {
        return `${months} ${months === 1 ? 'month' : 'months'} hosting`
    }

    const years = Math.floor(months / 12)
    return `${years} ${years === 1 ? 'year' : 'years'} hosting`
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


export function getAverageRating(reviews = []) {
    const ratedReviews = reviews.filter(review =>
        typeof review.rate === 'number' &&
        review.rate >= 1 &&
        review.rate <= 5
    )

    const reviewsCnt = ratedReviews.length

    return reviewsCnt
        ? ratedReviews.reduce((sum, review) => sum + review.rate, 0) / reviewsCnt
        : null
}

export function getNightCount({ checkIn, checkOut }) {
    if (!checkIn || !checkOut) return 0

    const nightCount = (
        Date.parse(checkOut) - Date.parse(checkIn)
    ) / (1000 * 60 * 60 * 24)

    return Number.isFinite(nightCount) && nightCount > 0
        ? nightCount
        : 0
}

export function hasBlockedDates(checkIn, checkOut, blockedDates = []) {
    return blockedDates.some(range =>
        range.checkIn < checkOut &&
        range.checkOut > checkIn
    )
}