import { useMemo, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'

import { loadStays } from '../store/actions/stay.actions'

import { showErrorMsg } from '../services/event-bus.service'
import { getFilterFromSearchParams, getNightlyPriceBounds } from '../services/stay/stay-search.service'
import { dateService } from '../services/date.service'
import { getStayDuration } from '../services/stay/util.service'

import { StayList } from '../cmps/StayList'
import { StayIndexMap } from '../cmps/StayIndexMap'

export function StayIndex() {
    const navigate = useNavigate()
    const { search: queryString } = useLocation()

    const filterBy = useMemo(() => getFilterFromSearchParams(new URLSearchParams(queryString)), [queryString])
    const requestedPageIdx = Number(new URLSearchParams(queryString).get('pageIdx') ?? 0)
    const pageIdx = Number.isSafeInteger(requestedPageIdx) && requestedPageIdx >= 0 ? requestedPageIdx : 0
    const stays = useSelector(storeState => storeState.stayModule.stays)
    const [pageInfo, setPageInfo] = useState({ total: 0, pageCount: 0 })
    const [isLoading, setIsLoading] = useState(true)
    const [hasError, setHasError] = useState(false)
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
        setIsLoading(true)
        setHasError(false)

        loadStays({ ...effectiveFilterBy, ...getNightlyPriceBounds(filterBy, getStayDuration(effectiveFilterBy)), pageIdx }).then(pageInfo => {
            if (!isCurrentRequest || pageInfo === null) return

            const lastPageIdx = Math.max(0, pageInfo.pageCount - 1)
            if (pageIdx > lastPageIdx) {
                const params = new URLSearchParams(queryString)
                if (lastPageIdx) params.set('pageIdx', String(lastPageIdx))
                else params.delete('pageIdx')
                navigate({ search: params.toString() ? `?${params}` : '' }, { replace: true })
                return
            }

            setPageInfo(pageInfo)
            setIsLoading(false)
        }).catch(() => {
            if (isCurrentRequest) {
                setHasError(true)
                setIsLoading(false)
                showErrorMsg('Cannot load stays')
            }
        })

        return () => { isCurrentRequest = false }
    }, [effectiveFilterBy, filterBy, pageIdx, navigate, queryString])

    function onPageChange(nextPageIdx) {
        if (nextPageIdx === pageIdx) return
        const params = new URLSearchParams(queryString)
        if (nextPageIdx) params.set('pageIdx', String(nextPageIdx))
        else params.delete('pageIdx')
        navigate({ search: params.toString() ? `?${params}` : '' })
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    function onMapBoundsChange(bounds) {
        const searchParams = new URLSearchParams(queryString)

        searchParams.set('north', bounds.north)
        searchParams.set('south', bounds.south)
        searchParams.set('east', bounds.east)
        searchParams.set('west', bounds.west)
        searchParams.set('centerLat', bounds.centerLat)
        searchParams.set('centerLng', bounds.centerLng)
        searchParams.set('zoom', bounds.zoom)

        navigate({
            pathname: '/stay',
            search: searchParams.toString()
        }, { replace: true })
    }

    const mapView = useMemo(() => {
        const searchParams = new URLSearchParams(queryString)

        const centerLat = Number(searchParams.get('centerLat'))
        const centerLng = Number(searchParams.get('centerLng'))
        const zoom = Number(searchParams.get('zoom'))

        if (
            !searchParams.has('centerLat') ||
            !searchParams.has('centerLng') ||
            !searchParams.has('zoom') ||
            !Number.isFinite(centerLat) ||
            !Number.isFinite(centerLng) ||
            !Number.isFinite(zoom) ||
            zoom < 1
        ) {
            return null
        }

        return {
            center: { lat: centerLat, lng: centerLng },
            zoom
        }
    }, [queryString])

    return (
        <section className={`stay-index ${showMap ? 'with-map' : ''}`}>
            {isLoading && <p className="stay-list-status" role="status">Loading stays...</p>}
            {hasError && <p className="stay-list-status">Stays could not be loaded.</p>}
            {!isLoading && !hasError && <StayList
                stays={stays}
                total={pageInfo.total}
                pageIdx={pageIdx}
                pageCount={pageInfo.pageCount}
                onPageChange={onPageChange}
                filterBy={filterBy}
                effectiveFilterBy={effectiveFilterBy} />}

            {showMap && (
                <StayIndexMap
                    stays={stays}
                    destination={filterBy.destination}
                    mapView={mapView}
                    onMapBoundsChange={onMapBoundsChange} />
            )}
        </section>
    )
}
