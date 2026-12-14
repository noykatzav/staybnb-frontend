import { stayService } from '../../services/stay/index.js'
import { store } from '../store.js'
import { ADD_STAY, REMOVE_STAY, SET_STAYS, SET_STAY, UPDATE_STAY, ADD_STAY_REVIEW } from '../reducers/stay.reducer.js'

let latestStaysRequestId = 0

export async function loadStays(filterBy) {
    const requestId = ++latestStaysRequestId
    try {
        const { stays, total, pageCount } = await stayService.query({ ...filterBy, pageInfo: true })
        if (requestId === latestStaysRequestId) {
            store.dispatch(getCmdSetStays(stays))
            return { total, pageCount }
        }
        return null
    } catch (err) {
        console.log('Cannot load stays', err)
        throw err
    }
}

export async function loadStay(stayId) {
    try {
        const stay = await stayService.getById(stayId)
        store.dispatch(getCmdSetStay(stay))
    } catch (err) {
        console.log('Cannot load stay', err)
        throw err
    }
}

export async function removeStay(stayId) {
    try {
        await stayService.remove(stayId)
        store.dispatch(getCmdRemoveStay(stayId))
    } catch (err) {
        console.log('Cannot remove stay', err)
        throw err
    }
}

export async function addStay(stay) {
    try {
        const savedStay = await stayService.save(stay)
        store.dispatch(getCmdAddStay(savedStay))
        return savedStay
    } catch (err) {
        console.log('Cannot add stay', err)
        throw err
    }
}

export async function updateStay(stay) {
    try {
        const savedStay = await stayService.save(stay)
        store.dispatch(getCmdUpdateStay(savedStay))
        return savedStay
    } catch (err) {
        console.log('Cannot save stay', err)
        throw err
    }
}

export async function addStayReview(stayId, txt, rate) {
    try {
        const review = await stayService.addStayReview(stayId, txt, rate)
        store.dispatch(getCmdAddStayReview(review))
        return review
    } catch (err) {
        console.log('Cannot add stay review', err)
        throw err
    }
}

// Command Creators:
function getCmdSetStays(stays) {
    return {
        type: SET_STAYS,
        stays
    }
}
function getCmdSetStay(stay) {
    return {
        type: SET_STAY,
        stay
    }
}
function getCmdRemoveStay(stayId) {
    return {
        type: REMOVE_STAY,
        stayId
    }
}
function getCmdAddStay(stay) {
    return {
        type: ADD_STAY,
        stay
    }
}
function getCmdUpdateStay(stay) {
    return {
        type: UPDATE_STAY,
        stay
    }
}
function getCmdAddStayReview(review) {
    return {
        type: ADD_STAY_REVIEW,
        review
    }
}
