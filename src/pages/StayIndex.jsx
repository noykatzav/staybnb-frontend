import { useMemo, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'

import { loadStays } from '../store/actions/stay.actions'

import { showErrorMsg } from '../services/event-bus.service'
import { getFilterFromSearchParams } from '../services/stay/stay-search.service'
import { dateService } from '../services/date.service'

import { StayList } from '../cmps/StayList'
import { StayIndexMap } from '../cmps/StayIndexMap'

export function StayIndex() {
    const navigate = useNavigate()
    const { search: queryString } = useLocation()

    const filterBy = useMemo(() => getFilterFromSearchParams(new URLSearchParams(queryString)), [queryString])
    const stays = useSelector(storeState => storeState.stayModule.stays)
    const effectiveFilterBy = useMemo(() => {
        if (filterBy.checkIn || filterBy.checkOut) return filterBy

        const today = new Date()

        return {
            ...filterBy,
            checkIn: dateService.getDateKey(dateService.addDays(today, 1)),
            checkOut: dateService.getDateKey(dateService.addDays(today, 3)),
        }
    }, [filterBy])

    const showMap = Boolean(filterBy.destination || filterBy.bounds)

    useEffect(() => {
        let isCurrentRequest = true

        loadStays(effectiveFilterBy).catch(() => {
            if (isCurrentRequest) showErrorMsg('Cannot load stays')
        })

        return () => { isCurrentRequest = false }
    }, [effectiveFilterBy])

    function onMapBoundsChange(bounds) {
        const searchParams = new URLSearchParams(queryString)

        searchParams.delete('destination')

        searchParams.set('north', bounds.north)
        searchParams.set('south', bounds.south)
        searchParams.set('east', bounds.east)
        searchParams.set('west', bounds.west)

        navigate({
            pathname: '/stay',
            search: searchParams.toString()
        }, { replace: true })
    }

    return (
        <section className={`stay-index ${showMap ? 'with-map' : ''}`}>
            <StayList 
                stays={stays}
                filterBy={filterBy}
                effectiveFilterBy={effectiveFilterBy} />

            {showMap && (
                <StayIndexMap
                    stays={stays}
                    destination={filterBy.destination}
                    onMapBoundsChange={onMapBoundsChange} />
            )}
        </section>
    )
}
