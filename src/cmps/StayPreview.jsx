import PropTypes from 'prop-types'
import { StayCarousel } from './StayCarousel'
import { Link, useLocation } from 'react-router-dom'

import { getStayDateLabel } from '../services/stay/util.service'
import { getStayDuration } from '../services/stay/util.service'

export function StayPreview({ stay, filterBy, filterWithDefaultDates }) {
    const { search } = useLocation()
    const detailsParams = new URLSearchParams(search)

    if (filterWithDefaultDates.checkIn && filterWithDefaultDates.checkOut) {
        detailsParams.set('checkIn', filterWithDefaultDates.checkIn)
        detailsParams.set('checkOut', filterWithDefaultDates.checkOut)
    }

    const detailsSearch = detailsParams.toString()

    const defaultCheckIn = filterBy.checkIn ? null : filterWithDefaultDates.checkIn
    const defaultCheckOut = filterBy.checkOut ? null : filterWithDefaultDates.checkOut
    const stayDuration = getStayDuration(filterWithDefaultDates)

    const reviewsCnt = stay.reviews?.length || 0
    const avgRating = stay.reviews?.length
        ? stay.reviews.reduce((sum, review) => sum + review.rate, 0) / reviewsCnt
        : 0
    var formattedRating = Number(avgRating.toFixed(2)).toString()
    formattedRating = formattedRating.includes('.') ? formattedRating : `${formattedRating}.0`

    return <Link to={`/stay/${stay._id}${detailsSearch ? `?${detailsSearch}` : ''}`} className="stay-preview">
        <StayCarousel imgUrls={stay.imgUrls} />
        <h1 className="stay-preview-location">{`${stay.type} in ${stay.loc.city}`}</h1>
        <p className="stay-preview-rating">
            {reviewsCnt > 0 && (
                <span>
                    <img className="stay-rating-icon" src="/icons/star.svg" alt="" />
                    {`${formattedRating} (${reviewsCnt})`}
                </span>
            )}
        </p>
        <p className="stay-preview-name">{stay.name}</p>
        <p className="stay-preview-capacity">
            {stay.bedrooms && (<span>{`${stay.bedrooms} ${stay.bedrooms === 1 ? 'bedroom' : 'bedrooms'}`}</span>)}
            {stay.beds && (<span>{` · ${stay.beds} ${stay.beds === 1 ? 'bed' : 'beds'}`}</span>)}
            {stay.bathrooms && (<span>{` · ${stay.bathrooms} ${stay.bathrooms === 1 ? 'bath' : 'baths'}`}</span>)}
        </p>
        {defaultCheckIn && defaultCheckOut && (
            <p className="stay-preview-dates">
                {getStayDateLabel(filterWithDefaultDates)}
            </p>
        )}
        <p className="stay-preview-price">
            {
                stayDuration > 0
                    ? (<>₪<span>{(stay.price * stayDuration).toLocaleString()}</span> total</>)
                    : (<>₪<span>{stay.price.toLocaleString()}</span> per night</>)
            }
        </p>
    </Link>
}

StayPreview.propTypes = {
    stay: PropTypes.shape({
        _id: PropTypes.string.isRequired,
        name: PropTypes.string.isRequired,
        type: PropTypes.string.isRequired,
        imgUrls: PropTypes.arrayOf(PropTypes.string).isRequired,
        loc: PropTypes.shape({
            city: PropTypes.string.isRequired,
        }).isRequired,
        bedrooms: PropTypes.number,
        beds: PropTypes.number,
        bathrooms: PropTypes.number,
        price: PropTypes.number.isRequired,
        reviews: PropTypes.arrayOf(PropTypes.shape({ rate: PropTypes.number })),
    }).isRequired,
    filterBy: PropTypes.shape({
        checkIn: PropTypes.string.isRequired,
        checkOut: PropTypes.string.isRequired,
    }).isRequired,
    filterWithDefaultDates: PropTypes.shape({
        checkIn: PropTypes.string.isRequired,
        checkOut: PropTypes.string.isRequired,
    }).isRequired,
}
