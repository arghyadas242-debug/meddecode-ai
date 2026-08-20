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

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      payload?.error || 'Unable to analyze the prescription image.',
    )
  }

  if (!payload?.result) {
    throw new Error('The server returned an invalid analysis result.')
  }

  return payload.result
}