import PropTypes from 'prop-types'

export function ReviewPreview({ review }) {
    const { by, txt, rate, createdAt, stayDuration } = review

    const dateValue = createdAt?.$date ?? createdAt
    const date = dateValue ? new Date(dateValue) : null

    const formattedDate = date && !Number.isNaN(date.getTime())
        ? date.toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric',
        })
        : ''

    const hasStayDuration = Number.isInteger(stayDuration) && stayDuration > 0

    return (
        <article className="review-preview">
            <header className="review-author">
                {by?.imgUrl && (
                    <img src={by.imgUrl} alt="" />
                )}

                <h3>{by?.fullname?.trim().split(/\s+/)[0] || 'Guest'}</h3>
            </header>


            <div className="review-meta">
                {typeof rate === 'number' && rate >= 1 && rate <= 5 && (
                    <div className="review-rating" aria-label={`${rate} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map(star => (
                            <img
                                key={star}
                                src="/icons/star.svg"
                                alt=""
                                className={star <= rate ? 'filled' : ''}
                            />
                        ))}
                    </div>
                )}

                {formattedDate && (
                    <time dateTime={date.toISOString()}>
                        {formattedDate}
                    </time>
                )}

                {hasStayDuration && (
                    <span className="review-duration">
                        Stayed {stayDuration} {stayDuration === 1 ? 'night' : 'nights'}
                    </span>
                )}
            </div>

            <p className="review-txt">{txt}</p>
        </article>
    )
}

ReviewPreview.propTypes = {
    review: PropTypes.shape({
        txt: PropTypes.string.isRequired,
        rate: PropTypes.number,
        createdAt: PropTypes.oneOfType([
            PropTypes.string,
            PropTypes.number,
            PropTypes.shape({
                $date: PropTypes.string,
            }),
        ]),
        stayDuration: PropTypes.number,
        by: PropTypes.shape({
            fullname: PropTypes.string,
            imgUrl: PropTypes.string,
        }),
    }).isRequired,
}