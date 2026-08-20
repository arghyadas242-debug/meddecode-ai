import formidable from 'formidable'

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_FILE_SIZE = 4 * 1024 * 1024

const sendJson = (res, statusCode, payload) => {
  res.statusCode = statusCode
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(payload))
}

const parseMultipartImage = async (req) => {
  const form = formidable({
    maxFileSize: MAX_FILE_SIZE,
    keepExtensions: true,
    allowEmptyFiles: false,
    multiples: false,
    filter: ({ mimetype }) => {
      if (!mimetype || !ALLOWED_TYPES.has(mimetype)) {
        return false
      }
      return true
    },
  })

  return new Promise((resolve, reject) => {
    form.parse(req, (error, fields, files) => {
      if (error) {
        reject(error)
        return
      }

      const file = files.image?.[0] ?? files.image ?? null

      if (!file) {
        reject(new Error('No image provided.'))
        return
      }

      resolve({ fields, file })
    })
  })
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method === 'GET') {
    sendJson(res, 200, {
      status: 'ok',
      message: 'MedDecode analysis endpoint is healthy.',
    })
    return
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' })
    return
  }

  try {
    const { file } = await parseMultipartImage(req)

    const mimeType = file.mimetype || ''
    if (!file) {
      sendJson(res, 400, { error: 'No image provided.' })
      return
    }

    if (!ALLOWED_TYPES.has(mimeType)) {
      sendJson(res, 415, {
        error: 'Invalid file type. Please upload a JPEG, PNG, or WebP image.',
      })
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      sendJson(res, 413, {
        error: 'Image is larger than 4 MB. Please upload a smaller image.',
      })
      return
    }

    const fakeResponse = {
      detectedMedicine: 'Amlodipine 5mg',
      genericName: 'Amlodipine',
      prescriptionInstruction: 'Take one tablet daily after breakfast as directed by your clinician.',
      timing: 'Morning',
      medicineMatch: 'High confidence match',
      confidence: 93,
      warnings: [
        'This is a demo analysis only. Please verify with a healthcare professional.',
      ],
      disclaimer:
        'MedDecode does not diagnose, change prescriptions, or independently recommend medicine substitution. Always confirm medication decisions with a qualified healthcare professional.',
    }

    sendJson(res, 200, fakeResponse)
  } catch (error) {
    const message = error?.message || 'Unable to analyze the uploaded image.'

    if (message === 'No image provided.') {
      sendJson(res, 400, { error: 'No image provided.' })
      return
    }

    if (message.includes('maxFileSize')) {
      sendJson(res, 413, {
        error: 'Image is larger than 4 MB. Please upload a smaller image.',
      })
      return
    }

    if (message.includes('Unsupported file type')) {
      sendJson(res, 415, {
        error: 'Invalid file type. Please upload a JPEG, PNG, or WebP image.',
      })
      return
    }

    sendJson(res, 400, { error: message })
  }
}
