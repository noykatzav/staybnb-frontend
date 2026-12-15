import PropTypes from 'prop-types'

export function StayDetailsNav({
    hasReviews,
    showBooking,
    hasDates,
    totalPrice,
    avgRate,
    reviewCount,
    isSaving = false,
    onBooking,
}) {
    function onNavigateToSection(ev) {
        ev.preventDefault()

        const sectionId = ev.currentTarget.hash.slice(1)
        const section = document.getElementById(sectionId)

        section?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
        })
    }

    return (
        <header className="stay-details-nav">
            <div className="details-nav-content">
                <nav className="details-nav-links" aria-label="Stay sections">
                    <a href="#stay-photos" onClick={onNavigateToSection}>Photos</a>
                    <a href="#stay-amenities" onClick={onNavigateToSection}>Amenities</a>
                    {hasReviews && <a href="#stay-reviews" onClick={onNavigateToSection}>Reviews</a>}
                    <a href="#stay-location" onClick={onNavigateToSection}>Location</a>
                </nav>

                {showBooking && (
                    <div className="details-nav-booking">
                        <div className="details-nav-summary">
                            <span
                                className={`details-nav-price${hasDates ? ' has-dates' : ''}`}
                            >
                                {hasDates
                                    ? `₪${totalPrice.toLocaleString('en-US')} total`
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
    isSaving: PropTypes.bool,
    onBooking: PropTypes.func.isRequired,
}