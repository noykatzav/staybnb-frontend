import { httpService } from '../http.service'

export const stayService = {
    query,
    getPriceRange,
    getById,
    save,
    remove,
    addStayReview
}

function getPriceRange(filterBy) {
    const ignoredKeys = ['minPrice', 'maxPrice', 'priceMode', 'pageIdx', 'pageInfo', 'sortField', 'sortDir']
    const nonpriceFilter = Object.fromEntries(Object.entries(filterBy).filter(([key]) => !ignoredKeys.includes(key)))
    return httpService.get('stay/price-range', nonpriceFilter)
}

async function query(filterBy) {
    return httpService.get('stay', filterBy)
}

function getById(stayId) {
    return httpService.get(`stay/${stayId}`)
}

async function remove(stayId) {
    return httpService.delete(`stay/${stayId}`)
}
async function save(stay) {
    var savedStay
    if (stay._id) {
        savedStay = await httpService.put(`stay/${stay._id}`, stay)
    } else {
        savedStay = await httpService.post('stay', stay)
    }
    return savedStay
}

async function addStayReview(stayId, txt, rate) {
    const savedReview = await httpService.post(`stay/${stayId}/review`, { txt, rate })
    return savedReview
}
