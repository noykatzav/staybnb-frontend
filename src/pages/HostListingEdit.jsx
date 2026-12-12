import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useParams } from 'react-router-dom'

import { ImgUploader } from '../cmps/ImgUploader'
import { loadHostListing, updateHostListing } from '../store/actions/host.actions'
import { showErrorMsg, showSuccessMsg } from '../services/event-bus.service'

const NUMBER_FIELDS = [
    { name: 'price', label: 'Price per night', min: 1, step: 0.5 },
    { name: 'capacity', label: 'Capacity', min: 1, step: 1 },
    { name: 'bedrooms', label: 'Bedrooms', min: 0, step: 1 },
    { name: 'beds', label: 'Beds', min: 0, step: 1 },
    { name: 'bathrooms', label: 'Bathrooms', min: 0, step: 0.5 }
]

export function HostListingEdit() {
    const { stayId } = useParams()
    const listing = useSelector(storeState => storeState.hostModule.listing)
    const userId = useSelector(storeState => storeState.userModule.user?._id)
    const [stayToEdit, setStayToEdit] = useState(null)
    const [amenitiesTxt, setAmenitiesTxt] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [hasError, setHasError] = useState(false)
    const canEdit = !isLoading && !hasError && !!stayToEdit
    const canRemovePhoto = (stayToEdit?.imgUrls.length || 0) > 5

    useEffect(() => {
        let isCurrent = true
        async function onLoadListing() {
            if (!userId) {
                setHasError(true)
                setIsLoading(false)
                return
            }
            try {
                setIsLoading(true)
                setHasError(false)
                await loadHostListing(stayId, userId)
            } catch (err) {
                if (isCurrent) setHasError(true)
            } finally {
                if (isCurrent) setIsLoading(false)
            }
        }
        onLoadListing()
        return () => { isCurrent = false }
    }, [stayId, userId])

    useEffect(() => {
        if (isLoading || hasError || listing?._id !== stayId) return
        setStayToEdit(structuredClone(listing))
        setAmenitiesTxt(listing.amenities?.join(', ') || '')
    }, [listing, stayId, isLoading, hasError])

    function handleChange(ev) {
        const { name, value } = ev.target
        setStayToEdit(current => ({
            ...current,
            [name]: NUMBER_FIELDS.some(field => field.name === name) ? Number(value) : value
        }))
    }

    function onChangeLocation(ev) {
        const { name, value } = ev.target
        setStayToEdit(current => ({ ...current, loc: { ...current.loc, [name]: value } }))
    }

    function onAddPhoto(url) {
        setStayToEdit(current => ({ ...current, imgUrls: [...current.imgUrls, url] }))
    }

    function onRemovePhoto(idx) {
        if (!canRemovePhoto) {
            showErrorMsg('A listing needs at least 5 photos')
            return
        }
        setStayToEdit(current => ({ ...current, imgUrls: current.imgUrls.filter((_, photoIdx) => photoIdx !== idx) }))
    }

    async function onSaveListing(ev) {
        ev.preventDefault()
        try {
            setIsSaving(true)
            const amenities = amenitiesTxt.split(',').map(item => item.trim()).filter(Boolean)
            const savedListing = await updateHostListing({
                ...stayToEdit,
                amenities
            }, userId)
            setStayToEdit(structuredClone(savedListing))
            showSuccessMsg('Listing saved')
        } catch (err) {
            showErrorMsg(err.message || 'Cannot save listing')
        } finally {
            setIsSaving(false)
        }
    }

    let statusMessage = ''
    if (isLoading) statusMessage = 'Loading listing...'
    else if (hasError) statusMessage = 'Listing could not be loaded. Check that it belongs to your account.'

    return (
        <section className="host-listing-edit">
            <Link className="back-link" to="/hosting/listings">← All listings</Link>
            {statusMessage && <p>{statusMessage}</p>}
            {canEdit && (
                <form onSubmit={onSaveListing}>
                    <div className="editor-heading">
                        <h1>Edit listing</h1>
                        <button className="save-button" type="submit" disabled={isSaving}>
                            {isSaving ? 'Saving...' : 'Save changes'}
                        </button>
                    </div>
                    <div className="editor-layout">
                        <div className="details">
                            <section>
                                <h2>About your place</h2>
                                <label>
                                    Title
                                    <input name="name" value={stayToEdit.name} onChange={handleChange} required />
                                </label>
                                <label>
                                    Property type
                                    <input name="type" value={stayToEdit.type} onChange={handleChange} required />
                                </label>
                                <label>
                                    Description
                                    <textarea name="summary" value={stayToEdit.summary} onChange={handleChange} rows="6" required />
                                </label>
                            </section>
                            <section>
                                <h2>Space and price</h2>
                                <div className="field-grid">
                                    {NUMBER_FIELDS.map(field => (
                                        <label key={field.name}>
                                            {field.label}
                                            <input type="number" name={field.name} value={stayToEdit[field.name]} min={field.min} step={field.step} onChange={handleChange} required />
                                        </label>
                                    ))}
                                </div>
                            </section>
                            <section>
                                <h2>Location and amenities</h2>
                                <label>
                                    Address
                                    <input name="address" value={stayToEdit.loc?.address || ''} onChange={onChangeLocation} />
                                </label>
                                <div className="field-grid">
                                    <label>
                                        City
                                        <input name="city" value={stayToEdit.loc?.city || ''} onChange={onChangeLocation} required />
                                    </label>
                                    <label>
                                        Country
                                        <input name="country" value={stayToEdit.loc?.country || ''} onChange={onChangeLocation} required />
                                    </label>
                                </div>
                                <label>
                                    Amenities (separate with commas)
                                    <textarea value={amenitiesTxt} onChange={ev => setAmenitiesTxt(ev.target.value)} rows="3" />
                                </label>
                            </section>
                        </div>
                        <section className="photos">
                            <h2>Photos</h2>
                            <p>{stayToEdit.imgUrls.length} photos · minimum 5</p>
                            <ImgUploader onUploaded={onAddPhoto} />
                            <ul>
                                {stayToEdit.imgUrls.map((url, idx) => (
                                    <li key={`${url}-${idx}`}>
                                        <img src={url} alt={`${stayToEdit.name} photo ${idx + 1}`} />
                                        <button type="button" onClick={() => onRemovePhoto(idx)} disabled={!canRemovePhoto}>Remove</button>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    </div>
                </form>
            )}
        </section>
    )
}
