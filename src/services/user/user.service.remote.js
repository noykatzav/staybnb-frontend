import { httpService } from '../http.service'

export const userService = {
	login,
	loginDemo,
	logout,
	signup,
	getUsers,
	getById,
	remove,
	update,
    getSession,
}

function getUsers() {
	return httpService.get(`user`)
}

async function getById(userId) {
	const user = await httpService.get(`user/${userId}`)
	return user
}

function remove(userId) {
	return httpService.delete(`user/${userId}`)
}

async function update({ _id, score }) {
	const user = await httpService.put(`user/${_id}`, { _id, score })
	return user
}

async function login(userCred) {
	const user = await httpService.post('auth/login', userCred)
	if (user) return toClientUser(user)
}

async function loginDemo() {
    const user = await httpService.post('auth/demo-login')
    return toClientUser(user)
}

async function signup(userCred) {
	if (!userCred.imgUrl) userCred.imgUrl = 'https://cdn.pixabay.com/photo/2020/07/01/12/58/icon-5359553_1280.png'
	userCred.score = 10000

    const user = await httpService.post('auth/signup', userCred)
	return toClientUser(user)
}

async function logout() {
    await httpService.post('auth/logout')
}

function toClientUser(user) {
    return {
        _id: user._id, 
        fullname: user.fullname, 
        imgUrl: user.imgUrl, 
        score: user.score, 
        isAdmin: user.isAdmin,
        isHost: user.isHost
    }
}

async function getSession() {
    sessionStorage.removeItem('loggedinUser')
    try {
        const user = await httpService.get('auth/me')
        return toClientUser(user)
    } catch (err) {
        if (err.response?.status === 401) return null
        throw err
    }
}
