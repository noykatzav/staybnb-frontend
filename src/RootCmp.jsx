import { Routes, Route, Navigate, useMatch } from 'react-router'
import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'

import { AboutUs, AboutTeam, AboutVision } from './pages/AboutUs'
import { StayIndex } from './pages/StayIndex.jsx'
import { Chat } from './pages/Chat.jsx'
import { AdminIndex } from './pages/AdminIndex.jsx'

import { StayDetails } from './pages/StayDetails.jsx'
import { UserDetails } from './pages/UserDetails'

import { StayHeader } from './cmps/header/StayHeader'
import { StayMobileNav } from './cmps/header/StayMobileNav'
import { AppFooter } from './cmps/AppFooter'
import { UserMsg } from './cmps/UserMsg.jsx'
import { Modal } from './cmps/Modal'
import {
    socketService,
    SOCKET_EVENT_NEW_ORDER_CREATED,
    SOCKET_EVENT_ORDER_APPROVED,
} from './services/socket.service'
import { showErrorMsg } from './services/event-bus.service'
import { loadOrders } from './store/actions/order.actions'
import { loadSession } from './store/actions/user.actions'
import { LoginSignup, Login, Signup } from './pages/LoginSignup.jsx'
import { HostIndex } from './pages/HostIndex'
import { StayBooking } from './pages/StayBooking'
import { HostListings } from './pages/HostListings'
import { HostListingEdit } from './pages/HostListingEdit'
import { Trips } from './pages/Trips'
import { ProfilePage } from './pages/ProfilePage'


export function RootCmp() {
    const userId = useSelector(storeState => storeState.userModule.user?._id)
    const navigate = useNavigate()
    const isStayDetails = !!useMatch('/stay/:stayId')
    const isHostReservations = !!useMatch('/hosting/reservations')
    const isTrips = !!useMatch('/trips')
    const [orderNotification, setOrderNotification] = useState(null)

    useEffect(() => {
        loadSession().catch(() => showErrorMsg('Could not restore your session'))
    }, [])

    useEffect(() => {
        setOrderNotification(null)
    }, [userId])

    useEffect(() => {
        if (!userId) return

        async function onNewOrderCreated(order) {
            if ((order?.hostId || order?.host?._id) !== userId) return

            setOrderNotification({ type: 'new', order })

            if (!isHostReservations) return

            try {
                await loadOrders({ hostId: userId })
            } catch (err) {
                showErrorMsg('Cannot refresh reservations')
            }
        }

        async function onOrderApproved(order) {
            if (order?.buyer?._id !== userId || order.status !== 'approved') return

            setOrderNotification({ type: 'approved', order })

            if (!isTrips) return

            try {
                await loadOrders({ buyerId: userId })
            } catch (err) {
                showErrorMsg('Cannot refresh trips')
            }
        }

        socketService.on(SOCKET_EVENT_NEW_ORDER_CREATED, onNewOrderCreated)
        socketService.on(SOCKET_EVENT_ORDER_APPROVED, onOrderApproved)

        return () => {
            socketService.off(SOCKET_EVENT_NEW_ORDER_CREATED, onNewOrderCreated)
            socketService.off(SOCKET_EVENT_ORDER_APPROVED, onOrderApproved)
        }
    }, [userId, isHostReservations, isTrips])

    function onViewOrders() {
        const destination = orderNotification.type === 'approved'
            ? '/trips'
            : '/hosting/reservations'

        setOrderNotification(null)
        navigate(destination)
    }

    const isApprovalNotification = orderNotification?.type === 'approved'
    const isVisibleNotification = isApprovalNotification
        ? orderNotification.order.buyer?._id === userId
        : (orderNotification?.order.hostId || orderNotification?.order.host?._id) === userId

    return (
        <div className="main-container">
            <StayHeader />
            <UserMsg />

            <main className={isStayDetails ? 'details-container full' : ''}>
                <Routes>
                    <Route path="/" element={<Navigate to="/stay" replace />} />
                    <Route path="about" element={<AboutUs />}>
                        <Route path="team" element={<AboutTeam />} />
                        <Route path="vision" element={<AboutVision />} />
                    </Route>
                    <Route path="stay" element={<StayIndex />} />
                    <Route path="stay/:stayId" element={<StayDetails />} />
                    <Route path="book/stays/:stayId" element={<StayBooking />} />
                    <Route path="trips" element={<Trips />} />
                    <Route path="profile" element={<ProfilePage />} />
                    <Route path="user/:id" element={<UserDetails />} />
                    <Route path="chat" element={<Chat />} />
                    <Route path="admin" element={<AdminIndex />} />
                    <Route path="/hosting" element={<Navigate to="/hosting/reservations" replace />} />
                    <Route path="/hosting/reservations" element={<HostIndex />} />
                    <Route path="hosting/listings" element={<HostListings />} />
                    <Route path="hosting/listings/:stayId" element={<HostListingEdit />} />
                    <Route path="auth" element={<LoginSignup />}>
                        <Route path="login" element={<Login />} />
                        <Route path="signup" element={<Signup />} />
                    </Route>
                </Routes>
            </main>
            <StayMobileNav />
            <AppFooter />
            {orderNotification && isVisibleNotification && (
                <Modal
                    title={isApprovalNotification
                        ? 'Reservation approved'
                        : 'New reservation request'}
                    onClose={() => setOrderNotification(null)}
                >
                    <p>
                        {isApprovalNotification
                            ? `Your reservation for ${orderNotification.order.stay?.name || 'your stay'} was approved.`
                            : `${orderNotification.order.buyer?.fullname || 'A guest'} requested to book ${orderNotification.order.stay?.name || 'your listing'}.`}
                    </p>
                    <button type="button" onClick={onViewOrders}>
                        {isApprovalNotification ? 'Go to my trips' : 'View reservations'}
                    </button>
                </Modal>
            )}
        </div>
    )
}


