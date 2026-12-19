import PropTypes from 'prop-types'
import { ReviewPreview } from './ReviewPreview.jsx'

export function ReviewList({ reviews }) {

    return (
        <ul className="review-list">
            {reviews.map(review => (
                <li key={review.id}>
                    <ReviewPreview review={review} />
                </li>
            ))}
        </ul>
    )
}

ReviewList.propTypes = {
    reviews: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.string.isRequired,
    })).isRequired,
}