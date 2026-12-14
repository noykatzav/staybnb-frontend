import PropTypes from 'prop-types'
import { StayPreview } from './StayPreview'

export function StayList({ stays, total, pageIdx, pageCount, onPageChange, filterBy, filterWithDefaultDates, isMapView }) {
    const visiblePageCount = Math.min(pageCount, isMapView ? 5 : 7)
    const firstPage = Math.min(Math.max(0, pageIdx - Math.floor(visiblePageCount / 2)), pageCount - visiblePageCount)
    const visiblePages = Array.from({ length: visiblePageCount }, (_, idx) => firstPage + idx)

    function getStayListTitle() {
        const city = filterBy.destination
        if (total > 1000) return city ? `Over 1,000 homes in ${city}` : 'Over 1,000 homes'
        const count = `${total} home${total === 1 ? '' : 's'}`
        return city ? `${count} in ${city}` : count
    }

    return <section className="stay-list-container results">
        <h2 className="stay-list-title">{getStayListTitle()}</h2>

        <ul className="stay-list">
            {stays.map(stay =>
                <li key={stay._id} className="stay-list-item">
                    <StayPreview
                        stay={stay}
                        filterBy={filterBy}
                        filterWithDefaultDates={filterWithDefaultDates} />
                </li>)
            }
        </ul>

        {pageCount > 1 && <nav className="stay-pagination" aria-label="Stay pages">
            <button type="button" onClick={() => onPageChange(pageIdx - 1)} disabled={pageIdx === 0} aria-label="Previous page">
                <img className="previous" src="/icons/chevron-right.svg" alt="" />
            </button>
            {visiblePages.map(page =>
                <button
                    type="button"
                    key={page}
                    className={page === pageIdx ? 'active' : ''}
                    onClick={() => onPageChange(page)}
                    aria-label={`Page ${page + 1}`}
                    aria-current={page === pageIdx ? 'page' : undefined}>
                    {page + 1}
                </button>
            )}
            <button type="button" onClick={() => onPageChange(pageIdx + 1)} disabled={pageIdx === pageCount - 1} aria-label="Next page">
                <img src="/icons/chevron-right.svg" alt="" />
            </button>
        </nav>}
    </section>
}

StayList.propTypes = {
    stays: PropTypes.arrayOf(PropTypes.shape({ _id: PropTypes.string.isRequired })).isRequired,
    total: PropTypes.number.isRequired,
    pageIdx: PropTypes.number.isRequired,
    pageCount: PropTypes.number.isRequired,
    onPageChange: PropTypes.func.isRequired,
    isMapView: PropTypes.bool.isRequired,
    filterBy: PropTypes.shape({ destination: PropTypes.string.isRequired }).isRequired,
    filterWithDefaultDates: PropTypes.shape({
        checkIn: PropTypes.string.isRequired,
        checkOut: PropTypes.string.isRequired,
    }).isRequired,
}
