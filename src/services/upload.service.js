import { httpService } from './http.service'

export const uploadService = { uploadImg }

async function uploadImg(ev) {
    const file = ev.target.files?.[0]
    if (!file) throw new Error('Select an image to upload')
    return httpService.postFile('upload', file)
}
