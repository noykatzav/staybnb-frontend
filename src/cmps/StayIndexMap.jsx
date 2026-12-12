
import { StayMap } from './StayMap'

export function StayIndexMap( { stays, filterBy } ) {
    return (
        <div className="stay-index-map">
            <StayMap 
                stays={stays} />
        </div>
    )
}