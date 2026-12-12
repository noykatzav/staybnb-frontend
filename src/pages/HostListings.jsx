import PropTypes from 'prop-types'
import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'

import { loadHostListings } from '../store/actions/host.actions'
import { showErrorMsg } from '../services/event-bus.service'

export function HostListings() {
    const user = useSelector(storeState => storeState.userModule.user)
    const listings = useSelector(storeState => storeState.hostModule.listings)
    const [view, setView] = useState('gallery')
    const [isLoading, setIsLoading] = useState(true)
    const [loadedUserId, setLoadedUserId] = useState(null)
    const [hasError, setHasError] = useState(false)
    const isGallery = view === 'gallery'

    useEffect(() => {
        if (!user?._id) return

        let isCurrent = true
        async function onLoadListings() {
            try {
                setIsLoading(true)
                setHasError(false)
                await loadHostListings(user._id)
            } catch (err) {
                if (isCurrent) {
                    setHasError(true)
                    showErrorMsg('Cannot load listings')
                }
            } finally {
                if (isCurrent) {
                    setLoadedUserId(user._id)
                    setIsLoading(false)
                }
            }
        }
        onLoadListings()
        return () => { isCurrent = false }
    }, [user?._id])

    let content
    if (!user) {
        content = <p><Link to="/auth/login">Log in</Link> to view your listings.</p>
    } else if (isLoading || loadedUserId !== user._id) {
        content = <p>Loading listings...</p>
    } else if (hasError) {
        content = <p>Listings could not be loaded.</p>
    } else if (!listings.length) {
        content = <p>You have no listings yet.</p>
    } else {
        content = isGallery
            ? <HostListingGallery listings={listings} />
            : <HostListingRows listings={listings} />
    }

    return (
        <section className="host-listings">
            <div className="heading">
                <h1>Your listings</h1>
                <div className="view-options" aria-label="Listing view">
                    <button type="button" className={isGallery ? 'active' : ''} onClick={() => setView('gallery')} aria-pressed={isGallery}>Gallery</button>
                    <button type="button" className={!isGallery ? 'active' : ''} onClick={() => setView('table')} aria-pressed={!isGallery}>Table</button>
                </div>
            </div>
            {content}
        </section>
    )
}

function HostListingGallery({ listings }) {
    return (
        <ul className="gallery">
            {listings.map(listing => (
                <li key={listing._id}>
                    <Link to={`/hosting/listings/${listing._id}`}>
                        <img src={listing.imgUrls?.[0]} alt="" />
                        <h2>{listing.name}</h2>
                        <p>{listing.type} in {listing.loc?.city}, {listing.loc?.country}</p>
                        <p>${listing.price} per night</p>
                    </Link>
                </li>
            ))}
        </ul>
    )
}

function HostListingRows({ listings }) {
    return (
        <div className="listings-scroll">
            <div className="listings-grid" role="table" aria-label="Your listings">
                <div className="column-headings" role="row">
                    <span role="columnheader">Listing</span>
                    <span role="columnheader">Type</span>
                    <span role="columnheader">Location</span>
                    <span role="columnheader">Price</span>
                </div>
                <div className="listing-rows" role="rowgroup">
                    {listings.map(listing => (
                        <div className="listing-row" role="row" key={listing._id}>
                            <div role="cell">
                                <Link to={`/hosting/listings/${listing._id}`}>
                                    <img src={listing.imgUrls?.[0]} alt="" />
                                    {listing.name}
                                </Link>
                            </div>
                            <span role="cell">{listing.type}</span>
                            <span role="cell">{listing.loc?.city}, {listing.loc?.country}</span>
                            <span role="cell">${listing.price} / night</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

const listingsPropType = PropTypes.arrayOf(PropTypes.object).isRequired

HostListingGallery.propTypes = { listings: listingsPropType }
HostListingRows.propTypes = { listings: listingsPropType }
