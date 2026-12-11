import { httpService } from '../http.service'
import { userService } from '../user'

export const hostService = { queryListings, getListingById, saveListing }

async function queryListings() {
    const hostId = userService.getLoggedinUser()?._id
    if (!hostId) return []

    return httpService.get('stay', { hostId })
}

async function getListingById(stayId) {
    const stay = await httpService.get(`stay/${stayId}`)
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

    return httpService.put(`stay/${_id}`, {
        _id, name: name.trim(), type: type.trim(), summary: summary.trim(),
        price, capacity, bedrooms, beds, bathrooms, amenities, loc, imgUrls
    })
}
