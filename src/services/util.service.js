export function makeId(length = 6) {
    var txt = ''
    var possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

    for (var i = 0; i < length; i++) {
        txt += possible.charAt(Math.floor(Math.random() * possible.length))
    }

    return txt
}

export function makeLorem(size = 100) {
    var words = ['The sky', 'above', 'the port', 'was', 'the color of television', 'tuned', 'to', 'a dead channel', '.', 'All', 'this happened', 'more or less', '.', 'I', 'had', 'the story', 'bit by bit', 'from various people', 'and', 'as generally', 'happens', 'in such cases', 'each time', 'it', 'was', 'a different story', '.', 'It', 'was', 'a pleasure', 'to', 'burn']
    var txt = ''
    while (size > 0) {
        size--
        txt += words[Math.floor(Math.random() * words.length)] + ' '
    }
    return txt
}

export function getRandomIntInclusive(min, max) {
    min = Math.ceil(min)
    max = Math.floor(max)
    return Math.floor(Math.random() * (max - min + 1)) + min //The maximum is inclusive and the minimum is inclusive 
}


export function randomPastTime() {
    const HOUR = 1000 * 60 * 60
    const WEEK = 1000 * 60 * 60 * 24 * 7

    const pastTime = getRandomIntInclusive(HOUR, WEEK)
    return Date.now() - pastTime
}

export function debounce(func, timeout = 300) {
    let timer
    return (...args) => {
        clearTimeout(timer)
        timer = setTimeout(() => { func.apply(this, args) }, timeout)
    }
}

export function saveToStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value))
}

export function loadFromStorage(key) {
    const data = localStorage.getItem(key)
    return (data) ? JSON.parse(data) : undefined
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