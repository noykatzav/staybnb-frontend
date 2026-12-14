import { dateService } from '../date.service.js'
import { getStayDateLabel } from '../stay/util.service.js'

const GUEST_KEYS = ['adults', 'children', 'infants', 'pets']
export const FILTER_AMENITIES = ['Kitchen', 'Wifi', 'Free parking', 'Washer', 'Heating', 'Air conditioning', 'Workspace', 'Pool', 'Hot tub', 'Self check-in', 'Balcony', 'Fireplace', 'Garden', 'Mountain view', 'Pets allowed', 'Sea view']
export const ADVANCED_KEYS = ['minPrice', 'maxPrice', 'priceMode', 'bedrooms', 'beds', 'bathrooms', 'amenities', 'label', 'type']

function validNumber(value) {
    const number = Number(value)
    return value !== null && value !== '' && Number.isFinite(number) && number >= 0 ? number : 0
}

export function getNightlyPriceBounds(filterBy, duration) {
    const divisor = filterBy.priceMode === 'total' ? Math.max(1, duration) : 1
    return { minPrice: filterBy.minPrice / divisor, maxPrice: filterBy.maxPrice / divisor }
}

export function getFilterWithDefaultDates(filterBy, today = new Date()) {
    if (filterBy.checkIn || filterBy.checkOut) return filterBy
    return {
        ...filterBy,
        checkIn: dateService.getDateKey(dateService.addDays(today, 1)),
        checkOut: dateService.getDateKey(dateService.addDays(today, 3)),
    }
}

export function getAdvancedFilterDefaults() {
    return { minPrice: 0, maxPrice: 0, priceMode: 'nightly', bedrooms: 0, beds: 0, bathrooms: 0, amenities: [], label: '', type: '' }
}

function getValidBounds(bounds) {
    if (!bounds) return null

    const north = Number(bounds.north)
    const south = Number(bounds.south)
    const east = Number(bounds.east)
    const west = Number(bounds.west)

    if (
        ![north, south, east, west].every(Number.isFinite) ||
        north < -90 || north > 90 ||
        south < -90 || south > 90 ||
        east < -180 || east > 180 ||
        west < -180 || west > 180 ||
        north <= south ||
        east <= west
    ) return null

    return { north, south, east, west }
}

export function getFilterFromSearchParams(searchParams) {
    const filterBy = {
        destination: searchParams.get('destination')?.trim() || '',
        checkIn: getValidDateKey(searchParams.get('checkIn')),
        checkOut: getValidDateKey(searchParams.get('checkOut')),
        bounds: getValidBounds({
            north: searchParams.get('north'),
            south: searchParams.get('south'),
            east: searchParams.get('east'),
            west: searchParams.get('west'),
        }),
    }

    for (const key of GUEST_KEYS) {
        const rawValue = searchParams.get(key) || ''
        const value = Number(rawValue)
        filterBy[key] = /^\d+$/.test(rawValue) && Number.isSafeInteger(value) && value > 0
            ? Math.min(value, key === 'adults' || key === 'children' ? 16 : 5)
            : 0
    }

    Object.assign(filterBy, {
        minPrice: validNumber(searchParams.get('minPrice')),
        maxPrice: validNumber(searchParams.get('maxPrice')),
        priceMode: searchParams.get('priceMode') === 'total' ? 'total' : 'nightly',
        bedrooms: Math.floor(validNumber(searchParams.get('bedrooms'))),
        beds: Math.floor(validNumber(searchParams.get('beds'))),
        bathrooms: Math.floor(validNumber(searchParams.get('bathrooms'))),
        amenities: FILTER_AMENITIES.filter(value => searchParams.getAll('amenities').includes(value)),
        label: searchParams.get('label') === 'Guest favorite' ? 'Guest favorite' : '',
        type: searchParams.get('type') === 'Hotel suite' ? 'Hotel suite' : '',
    })
    if (filterBy.maxPrice && filterBy.minPrice > filterBy.maxPrice) filterBy.maxPrice = 0

    if (filterBy.children && !filterBy.adults) filterBy.adults = 1
    if (filterBy.adults + filterBy.children > 16) filterBy.children = 16 - filterBy.adults
    if (!filterBy.checkIn) filterBy.checkOut = ''
    else if (!filterBy.checkOut || filterBy.checkOut <= filterBy.checkIn) {
        filterBy.checkOut = dateService.getDateKey(dateService.addDays(dateService.getDate(filterBy.checkIn), 1))
    }

    return filterBy
}

export function getSearchParamsFromFilter(filterBy) {
    const searchParams = new URLSearchParams()
    if (filterBy.destination.trim()) searchParams.set('destination', filterBy.destination.trim())

    const checkIn = getValidDateKey(filterBy.checkIn)
    const bounds = getValidBounds(filterBy.bounds)

    if (checkIn) {
        const checkOut = getValidDateKey(filterBy.checkOut)
        searchParams.set('checkIn', checkIn)
        searchParams.set('checkOut', checkOut > checkIn
            ? checkOut
            : dateService.getDateKey(dateService.addDays(dateService.getDate(checkIn), 1)))
    }

    for (const key of GUEST_KEYS) {
        if (filterBy[key] > 0) searchParams.set(key, String(filterBy[key]))
    }
    for (const key of ['minPrice', 'maxPrice', 'bedrooms', 'beds', 'bathrooms']) {
        if (filterBy[key] > 0) searchParams.set(key, String(filterBy[key]))
    }
    if (filterBy.priceMode === 'total') searchParams.set('priceMode', 'total')
    for (const amenity of FILTER_AMENITIES) {
        if (filterBy.amenities?.includes(amenity)) searchParams.append('amenities', amenity)
    }
    if (filterBy.label === 'Guest favorite') searchParams.set('label', filterBy.label)
    if (filterBy.type === 'Hotel suite') searchParams.set('type', filterBy.type)

    if (!filterBy.destination.trim() && bounds) {
        const { north, south, east, west } = bounds
        searchParams.set('north', String(north))
        searchParams.set('south', String(south))
        searchParams.set('east', String(east))
        searchParams.set('west', String(west))
    }

    return searchParams
}

export function getStayGuestLabel(guests) {
    const guestCount = guests.adults + guests.children
    return [
        guestCount && `${guestCount} guest${guestCount === 1 ? '' : 's'}`,
        guests.infants && `${guests.infants} infant${guests.infants === 1 ? '' : 's'}`,
        guests.pets && `${guests.pets} pet${guests.pets === 1 ? '' : 's'}`,
    ].filter(Boolean).join(', ') || 'Add guests'
}

export function getStaySearchLabels(filterBy, today = new Date()) {
    return {
        destination: filterBy.destination.trim() || 'Anywhere',
        dates: filterBy.checkIn ? getStayDateLabel(filterBy, today) : 'Anytime',
        guests: getStayGuestLabel(filterBy),
    }
}

export function changeGuestCount(guests, key, change) {
    const next = { ...guests }
    if (!GUEST_KEYS.includes(key) || ![-1, 1].includes(change)) return next
    const limit = key === 'adults' || key === 'children' ? 16 : 5
    const count = next[key] + change
    if (count < 0 || count > limit) return next
    if (key === 'adults' && count === 0 && next.children > 0) return next
    if (change > 0 && (key === 'adults' || key === 'children')) {
        const extraAdult = key === 'children' && next.adults === 0 ? 1 : 0
        if (next.adults + next.children + change + extraAdult > 16) return next
        if (extraAdult) next.adults = 1
    }
    next[key] = count
    return next
}

export function isFilterEmpty(filterBy) {
    return Object.values(filterBy).every(value =>
        value === '' || value === 0 || value === null || value === undefined
    )
}

function getValidDateKey(key) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key || '')) return ''
    const date = dateService.getDate(key)
    return dateService.getDateKey(date) === key ? key : ''
}
