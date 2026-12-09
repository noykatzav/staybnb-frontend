import PropTypes from 'prop-types'
import { StayPreview } from './StayPreview'

import { isFilterEmpty } from '../services/stay/stay-search.service'

export function StayList({ stays, filterBy, effectiveFilterBy }) {
    const isEmpty = isFilterEmpty(filterBy)

    function getStayListTitle() {
        const city = filterBy.destination
        const count = stays.length

        if (isEmpty) return 'Over 1,000 homes'

        if (city) {
            return count > 1000
                ? `Over 1,000 homes in ${city}`
                : `${count} homes in ${city}`
        }

        return count > 1000
            ? 'Over 1,000 homes'
            : `${count} homes`
    }

    return <section className={`stay-list-container results`}> {/* ${isEmpty ? 'browse' : 'results'} */}
        <h2 className="stay-list-title"> { getStayListTitle() } </h2>

        <ul className="stay-list">
            {stays.map(stay =>
                <li key={stay._id} className="stay-list-item">
                    <StayPreview 
                        stay={stay}
                        filterBy={filterBy}
                        effectiveFilterBy={effectiveFilterBy} />
                </li>)
            }
        </ul>
    </section>
}

StayList.propTypes = {
    stays: PropTypes.arrayOf(PropTypes.shape({ _id: PropTypes.string.isRequired })).isRequired,
    filterBy: PropTypes.shape({ destination: PropTypes.string.isRequired }).isRequired,
    effectiveFilterBy: PropTypes.shape({
        checkIn: PropTypes.string.isRequired,
        checkOut: PropTypes.string.isRequired,
    }).isRequired,
}
