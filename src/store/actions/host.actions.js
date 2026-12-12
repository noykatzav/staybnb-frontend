import { hostService } from '../../services/host'
import { store } from '../store'
import { SET_HOST_LISTINGS, SET_HOST_LISTING, UPDATE_HOST_LISTING } from '../reducers/host.reducer'

export async function loadHostListings(hostId) {
    try {
        const listings = await hostService.queryListings(hostId)
        store.dispatch(getCmdSetHostListings(listings))
    } catch (err) {
        console.log('Cannot load host listings', err)
        throw err
    }
}

export async function loadHostListing(stayId, hostId) {
    try {
        const listing = await hostService.getListingById(stayId, hostId)
        store.dispatch(getCmdSetHostListing(listing))
    } catch (err) {
        console.log('Cannot load host listing', err)
        throw err
    }
}

export async function updateHostListing(stay, hostId) {
    try {
        const savedListing = await hostService.saveListing(stay, hostId)
        store.dispatch(getCmdUpdateHostListing(savedListing))
        return savedListing
    } catch (err) {
        console.log('Cannot save host listing', err)
        throw err
    }
}

// Command Creators:
function getCmdSetHostListings(listings) {
    return { type: SET_HOST_LISTINGS, listings }
}

function getCmdSetHostListing(listing) {
    return { type: SET_HOST_LISTING, listing }
}

function getCmdUpdateHostListing(listing) {
    return { type: UPDATE_HOST_LISTING, listing }
}
