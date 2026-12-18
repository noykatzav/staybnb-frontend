import PropTypes from 'prop-types'
import { StayMap } from './StayMap'

function onMapBoundsChange() {
    // Map movement does not update search results on the details page.
}

export function StayDetailsMap({ stay }) {
    const hasLocation =
        Number.isFinite(stay.loc?.lat) &&
        Number.isFinite(stay.loc?.lng)

    return (
        <section className="stay-details-map">
            <h2>Where you’ll be</h2>
            <p>{stay.loc?.city}, {stay.loc?.country}</p>

            {hasLocation ? (
                <div className="stay-details-map-frame" id="stay-location">
                    <StayMap
                        stays={[stay]}
                        markerType="home"
                        mapView={{
                            center: {
                                lat: stay.loc.lat,
                                lng: stay.loc.lng,
                            },
                            zoom: 14,
                        }}
                        onBoundsChange={onMapBoundsChange}
                    />
                </div>
            ) : (
                <p>Map is unavailable for this stay.</p>
            )}
        </section>
    )
}

StayDetailsMap.propTypes = {
    stay: PropTypes.shape({
        loc: PropTypes.shape({
            lat: PropTypes.number,
            lng: PropTypes.number,
            city: PropTypes.string,
            country: PropTypes.string,
        }),
    }).isRequired,
}