import PropTypes from 'prop-types'

export function StayDetailsNav({ hasReviews }) {
    return (
        <nav className="stay-details-nav" aria-label="Stay sections">
            <div className="details-nav-content">
                <a href="#stay-photos">Photos</a>
                <a href="#stay-amenities">Amenities</a>
                {hasReviews && <a href="#stay-reviews">Reviews</a>}
            </div>
        </nav>
    )
}

StayDetailsNav.propTypes = {
    hasReviews: PropTypes.bool.isRequired,
}