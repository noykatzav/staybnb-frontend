import { useMemo, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'

import { loadStays } from '../store/actions/stay.actions'

import { showErrorMsg } from '../services/event-bus.service'
import { getFilterFromSearchParams } from '../services/stay/stay-search.service'
import { dateService } from '../services/date.service'

import { StayList } from '../cmps/StayList'
import { StayIndexMap } from '../cmps/StayIndexMap'

export function StayIndex() {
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

    useEffect(() => {
        let isCurrentRequest = true

        loadStays(effectiveFilterBy).catch(() => {
            if (isCurrentRequest) showErrorMsg('Cannot load stays')
        })

        return () => { isCurrentRequest = false }
    }, [effectiveFilterBy])

    return (
        <section className="stay-index">
            <StayList 
                stays={stays}
                filterBy={filterBy}
                effectiveFilterBy={effectiveFilterBy} />

            <StayIndexMap
                stays={stays}
                filterBy={filterBy}/>
        </section>
    )
}
