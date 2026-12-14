
import { storageService } from '../async-storage.service'
import { makeId, saveToStorage } from '../util.service'
import { userService } from '../user'
import demoStays from '../../data/demo-stays.json'

const STORAGE_KEY = 'stay'
const PAGE_SIZE = 20

export const stayService = {
    query,
    getPriceRange,
    getById,
    save,
    remove,
    addStayReview
}

const seedStaysPromise = _createStays()

async function getPriceRange(filterBy = {}) {
    await seedStaysPromise
    const stays = _filterStays(await storageService.query(STORAGE_KEY), { ...filterBy, minPrice: 0, maxPrice: 0 })
    const prices = stays.map(stay => stay.price).filter(price => Number.isFinite(price))
    return prices.length
        ? { minPrice: Math.min(...prices), maxPrice: Math.max(...prices) }
        : { minPrice: null, maxPrice: null }
}


async function query(filterBy = {}) {
    await seedStaysPromise
    var stays = await storageService.query(STORAGE_KEY)
    const { maxPrice, sortField, sortDir } = filterBy

    stays = _filterStays(stays, filterBy)

    if (maxPrice) {
        stays = stays.filter(stay => stay.price <= maxPrice)
    }

    if (sortField === 'type') {
        stays.sort((stay1, stay2) =>
            stay1[sortField].localeCompare(stay2[sortField]) * +sortDir)
    }
    else if (sortField === 'price') {
        stays.sort((stay1, stay2) =>
            (stay1[sortField] - stay2[sortField]) * +sortDir)
    } else {
        stays.sort((stay1, stay2) =>
            (_getAvgRating(stay1) - _getAvgRating(stay2)) * -1)
    }
    stays = stays.map(({ _id, name, type, summary, price, bedrooms, beds, bathrooms, loc, imgUrls, reviews }) => ({ _id, name, type, summary, price, bedrooms, beds, bathrooms, loc, imgUrls, reviews }))
    if (filterBy.pageInfo) {
        const pageIdx = Number(filterBy.pageIdx) || 0
        const total = stays.length
        return { stays: stays.slice(pageIdx * PAGE_SIZE, (pageIdx + 1) * PAGE_SIZE), total, pageCount: Math.ceil(total / PAGE_SIZE) }
    }
    return stays
}

function _filterStays(stays, filterBy) {
    const destination = filterBy.destination?.trim().toLocaleLowerCase() || ''
    const guestCount = (filterBy.adults || 0) + (filterBy.children || 0)
    const txtRegex = filterBy.txt ? new RegExp(filterBy.txt, 'i') : null

    return stays.filter(stay => {
        if (txtRegex && !txtRegex.test(stay.name) && !txtRegex.test(stay.summary)) return false
        if (filterBy.minPrice && stay.price < filterBy.minPrice) return false
        if (filterBy.maxPrice && stay.price > filterBy.maxPrice) return false
        for (const key of ['bedrooms', 'beds', 'bathrooms']) {
            if (filterBy[key] > 0 && (stay[key] || 0) < filterBy[key]) return false
        }
        if (filterBy.type && stay.type !== filterBy.type) return false
        if (filterBy.label && !stay.labels?.includes(filterBy.label)) return false
        if (filterBy.amenities?.some(amenity => !stay.amenities?.includes(amenity))) return false
        if (destination && ![stay.loc?.city, stay.loc?.country].some(value => value?.toLocaleLowerCase().includes(destination))) return false
        if (guestCount && (!Number.isFinite(stay.capacity) || stay.capacity < guestCount)) return false
        if (filterBy.pets > 0 && !stay.amenities?.includes('Pets allowed')) return false
        if (filterBy.checkIn && filterBy.checkOut && stay.blockedDates?.some(range =>
            range.checkIn <= filterBy.checkOut && range.checkOut >= filterBy.checkIn)) return false
        return true
    })
}

async function getById(stayId) {
    await seedStaysPromise
    return storageService.get(STORAGE_KEY, stayId)
}

async function remove(stayId) {
    await seedStaysPromise
    // throw new Error('Nope')
    await storageService.remove(STORAGE_KEY, stayId)
}

async function save(stay) {
    await seedStaysPromise
    var savedStay
    if (stay._id) {
        const stayToSave = {
            _id: stay._id,
            name: stay.name,
            type: stay.type,
            price: stay.price
        }
        savedStay = await storageService.put(STORAGE_KEY, stayToSave)
    } else {
        const stayToSave = {
            name: stay.name,
            type: stay.type,
            price: stay.price,
            blockedDates: [],
            // Later, owner is set by the backend
            host: userService.getLoggedinUser(),
            reviews: []
        }
        savedStay = await storageService.post(STORAGE_KEY, stayToSave)
    }
    return savedStay
}

async function addStayReview(stayId, txt, rate) {
    if (!Number.isInteger(rate) || rate < 1 || rate > 5) throw new Error('Rate must be a whole number from 1 to 5')
    if (typeof txt !== 'string' || !txt.trim()) throw new Error('Review text is required')
    // Later, this is all done by the backend
    const stay = await getById(stayId)

    const review = {
        id: makeId(),
        by: userService.getLoggedinUser(),
        txt,
        rate
    }
    stay.reviews.push(review)
    await storageService.put(STORAGE_KEY, stay)

    return review
}

async function _createStays() {
    const stays = await storageService.query(STORAGE_KEY)
    if (stays.length) return

    saveToStorage(STORAGE_KEY, demoStays)
}

function _getAvgRating(stay) {
    if (!stay.reviews?.length) return 0

    const sum = stay.reviews.reduce((acc, review) => acc + review.rate, 0)
    return sum / stay.reviews.length
}
