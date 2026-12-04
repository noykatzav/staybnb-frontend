import PropTypes from 'prop-types'

export function StayDetailsNav({
    hasReviews,
    showBooking,
    hasDates,
    totalPrice,
    avgRate,
    reviewCount,
    isSaving,
    onBooking,
}) {
    return (
        <header className="stay-details-nav">
            <div className="details-nav-content">
                <nav className="details-nav-links" aria-label="Stay sections">
                    <a href="#stay-photos">Photos</a>
                    <a href="#stay-amenities">Amenities</a>
                    {hasReviews && <a href="#stay-reviews">Reviews</a>}
                </nav>

                {showBooking && (
                    <div className="details-nav-booking">
                        <div className="details-nav-summary">
                            <span
                                className={`details-nav-price${hasDates ? ' has-dates' : ''}`}
                            >
                                {hasDates
                                    ? `$${totalPrice.toLocaleString('en-US')} total`
                                    : 'Add dates for prices'}
                            </span>

                            <div className="details-nav-rating">
                                {avgRate !== null && (
                                    <>
                                        <img src="/icons/star.svg" alt="" />
                                        <span className="details-nav-average">
                                            {avgRate}
                                        </span>
                                        <span aria-hidden="true">·</span>
                                    </>
                                )}

                                <span>
                                    {hasReviews
                                        ? `${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'}`
                                        : 'No reviews yet'}
                                </span>
                            </div>
                        </div>

                        <button
                            type="button"
                            className="details-nav-button"
                            disabled={isSaving}
                            onClick={onBooking}
                        >
                            {hasDates ? 'Reserve' : 'Check availability'}
                        </button>
                    </div>
                )}
            </div>
        </header>
    )
}

StayDetailsNav.propTypes = {
    hasReviews: PropTypes.bool.isRequired,
    showBooking: PropTypes.bool.isRequired,
    hasDates: PropTypes.bool.isRequired,
    totalPrice: PropTypes.number.isRequired,
    avgRate: PropTypes.string,
    reviewCount: PropTypes.number.isRequired,
    isSaving: PropTypes.bool.isRequired,
    onBooking: PropTypes.func.isRequired,
}