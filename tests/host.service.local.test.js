import assert from 'node:assert/strict'
import process from 'node:process'
import { after, before, describe, it } from 'node:test'
import { createServer } from 'vite'

const photoUrls = ['one', 'two', 'three', 'four', 'five', 'six']
const stays = [
    {
        _id: 'mine', host: { _id: 'u103' }, name: 'My place', type: 'Apartment',
        summary: 'A place to stay', price: 100, capacity: 2, bedrooms: 1, beds: 1,
        bathrooms: 1, amenities: ['Wifi'], loc: { city: 'Haifa', country: 'Israel', lat: 1 },
        imgUrls: photoUrls, reviews: [{ id: 'review' }]
    },
    { _id: 'other', host: { _id: 'u104' }, name: 'Other place', imgUrls: photoUrls }
]

describe('local host listing service', () => {
    let vite
    let hostService
    let values
    let originalStorage
    let originalSessionStorage
    let originalWindow
    let originalLocalMode

    before(async () => {
        originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
        originalSessionStorage = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage')
        originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
        originalLocalMode = process.env.VITE_LOCAL
        process.env.VITE_LOCAL = 'true'
        values = new Map([['stay', JSON.stringify(stays)]])
        globalThis.localStorage = {
            getItem: key => values.get(key) ?? null,
            setItem: (key, value) => values.set(key, value)
        }
        globalThis.sessionStorage = {
            getItem: key => key === 'loggedinUser' ? JSON.stringify({ _id: 'u103' }) : null
        }
        globalThis.window = {}
        vite = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' })
        hostService = (await vite.ssrLoadModule('/src/services/host/host.service.local.js')).hostService
    })

    after(async () => {
        await vite?.close()
        if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage)
        else delete globalThis.localStorage
        if (originalSessionStorage) Object.defineProperty(globalThis, 'sessionStorage', originalSessionStorage)
        else delete globalThis.sessionStorage
        if (originalWindow) Object.defineProperty(globalThis, 'window', originalWindow)
        else delete globalThis.window
        if (originalLocalMode === undefined) delete process.env.VITE_LOCAL
        else process.env.VITE_LOCAL = originalLocalMode
    })

    it('returns only the signed-in host’s listings', async () => {
        assert.deepEqual((await hostService.queryListings()).map(stay => stay._id), ['mine'])
        await assert.rejects(hostService.getListingById('other'), /Listing not found/)
    })

    it('saves editable fields and photos while preserving other stay data', async () => {
        const listing = await hostService.getListingById('mine')
        const savedListing = await hostService.saveListing({
            ...listing, name: 'Updated place', summary: 'Updated description', price: 150,
            capacity: 4, bedrooms: 2, beds: 3, bathrooms: 1.5,
            amenities: ['Kitchen'], loc: { ...listing.loc, city: 'Tel Aviv' },
            imgUrls: photoUrls.slice(0, 5)
        })
        assert.equal(savedListing.name, 'Updated place')
        assert.equal(savedListing.loc.city, 'Tel Aviv')
        assert.equal(savedListing.loc.lat, 1)
        assert.deepEqual(savedListing.reviews, stays[0].reviews)
        assert.deepEqual(savedListing.imgUrls, photoUrls.slice(0, 5))
        assert.equal(JSON.parse(values.get('stay'))[1].name, 'Other place')
    })

    it('rejects fewer than five photos without changing storage', async () => {
        const beforeSave = values.get('stay')
        await assert.rejects(hostService.saveListing({ ...(await hostService.getListingById('mine')), imgUrls: photoUrls.slice(0, 4) }), /at least 5 photos/)
        assert.equal(values.get('stay'), beforeSave)
    })
})
