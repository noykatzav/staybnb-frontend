import { storageService } from '../async-storage.service'
import { stayService } from '../stay'
import { userService } from '../user'

const STORAGE_KEY = 'stay'

export const hostService = { queryListings, getListingById, saveListing }

async function queryListings() {
    const hostId = userService.getLoggedinUser()?._id
    if (!hostId) return []

    await stayService.query()
    const stays = await storageService.query(STORAGE_KEY)
    return stays.filter(stay => stay.host?._id === hostId)
}

async function getListingById(stayId) {
    const stay = await stayService.getById(stayId)
    if (stay.host?._id !== userService.getLoggedinUser()?._id) {
        throw new Error('Listing not found')
    }
    return stay
}

async function saveListing(stayToEdit) {
    await getListingById(stayToEdit._id)
    if (!Array.isArray(stayToEdit.imgUrls) || stayToEdit.imgUrls.length < 5) {
        throw new Error('A listing needs at least 5 photos')
    }

    const { _id, name, type, summary, price, capacity, bedrooms, beds, bathrooms, amenities, loc, imgUrls } = stayToEdit
    if (!name?.trim() || !type?.trim() || !summary?.trim() || !loc?.city?.trim() || !loc?.country?.trim()) {
        throw new Error('Fill in all required listing details')
    }
    if (![price, capacity, bedrooms, beds, bathrooms].every(value => Number.isFinite(value) && value >= 0) || price <= 0 || capacity <= 0) {
        throw new Error('Enter valid prices and counts')
    }

    return storageService.put(STORAGE_KEY, {
        _id, name: name.trim(), type: type.trim(), summary: summary.trim(),
        price, capacity, bedrooms, beds, bathrooms, amenities, loc, imgUrls
    })
}
