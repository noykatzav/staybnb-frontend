export const SET_HOST_LISTINGS = 'SET_HOST_LISTINGS'
export const SET_HOST_LISTING = 'SET_HOST_LISTING'
export const UPDATE_HOST_LISTING = 'UPDATE_HOST_LISTING'

const initialState = { listings: [], listing: null }

export function hostReducer(state = initialState, action = {}) {
    switch (action.type) {
        case SET_HOST_LISTINGS:
            return { ...state, listings: action.listings }
        case SET_HOST_LISTING:
            return { ...state, listing: action.listing }
        case UPDATE_HOST_LISTING:
            return {
                ...state,
                listing: action.listing,
                listings: state.listings.map(listing => listing._id === action.listing._id ? action.listing : listing)
            }
        default:
            return state
    }
}
