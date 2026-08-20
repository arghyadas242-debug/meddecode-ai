export async function analyzePrescription(imageFile) {
  if (!imageFile) {
    throw new Error('No image selected.')
  }

  const formData = new FormData()
  formData.append('image', imageFile)

  const response = await fetch('/api/analyze', {
    method: 'POST',
    body: formData,
  })

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    const message = payload?.error || 'Unable to analyze the prescription image.'
    throw new Error(message)
  }

  const result = payload?.result

  if (!result || typeof result !== 'object') {
    throw new Error('The server returned an invalid analysis result.')
  }

  return result
}

export async function verifyMedicine(prescriptionImage, medicineImage) {
  if (!prescriptionImage || !medicineImage) {
    throw new Error('Please provide both the prescription image and the medicine package image.')
  }

  const formData = new FormData()
  formData.append('prescriptionImage', prescriptionImage)
  formData.append('medicineImage', medicineImage)

  const response = await fetch('/api/verify', {
    method: 'POST',
    body: formData,
  })

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    const message = payload?.error || 'Unable to compare the medicine package with the prescription.'
    throw new Error(message)
  }

  const result = payload?.result

  if (!result || typeof result !== 'object') {
    throw new Error('The server returned an invalid verification result.')
  }

  return result
}
