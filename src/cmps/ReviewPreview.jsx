import PropTypes from 'prop-types'

export function ReviewPreview({ review }) {
    const { by, txt, rate } = review

    return (
        <article className="review-preview">
            <header className="review-author">
                {by?.imgUrl && (
                    <img src={by.imgUrl} alt="" />
                )}

                <h3>{by?.fullname || 'Guest'}</h3>
            </header>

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

            <p className="review-txt">{txt}</p>
        </article>
    )
}

ReviewPreview.propTypes = {
    review: PropTypes.shape({
        txt: PropTypes.string.isRequired,
        rate: PropTypes.number,
        by: PropTypes.shape({
            fullname: PropTypes.string,
            imgUrl: PropTypes.string,
        }),
    }).isRequired,
}