import { useEffect, useRef, useState } from 'react'
import { analyzePrescription, verifyMedicine } from './services/api'
import './App.css'

const MAX_FILE_SIZE = 4 * 1024 * 1024

function App() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [error, setError] = useState('')
  const [analysisResult, setAnalysisResult] = useState(null)
  const [medicineFile, setMedicineFile] = useState(null)
  const [medicinePreviewUrl, setMedicinePreviewUrl] = useState('')
  const [verificationResult, setVerificationResult] = useState(null)
  const [verificationError, setVerificationError] = useState('')
  const [isVerifying, setIsVerifying] = useState(false)
  const [screen, setScreen] = useState('home')
  const cameraInputRef = useRef(null)
  const galleryInputRef = useRef(null)
  const medicineCameraInputRef = useRef(null)
  const medicineGalleryInputRef = useRef(null)

  const getStatusClassName = (status) => {
    if (status === 'Likely match') return 'status-green'
    if (status === 'Possible mismatch') return 'status-red'
    return 'status-amber'
  }

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }

      if (medicinePreviewUrl) {
        URL.revokeObjectURL(medicinePreviewUrl)
      }
    }
  }, [previewUrl, medicinePreviewUrl])

  const clearSelectedImage = () => {
    setSelectedFile(null)
    setError('')
    setPreviewUrl((currentUrl) => {
      if (currentUrl) {
        URL.revokeObjectURL(currentUrl)
      }
      return ''
    })

    if (cameraInputRef.current) {
      cameraInputRef.current.value = ''
    }

    if (galleryInputRef.current) {
      galleryInputRef.current.value = ''
    }
  }

  const clearMedicineImage = () => {
    setMedicineFile(null)
    setVerificationError('')
    setVerificationResult(null)
    setMedicinePreviewUrl((currentUrl) => {
      if (currentUrl) {
        URL.revokeObjectURL(currentUrl)
      }
      return ''
    })

    if (medicineCameraInputRef.current) {
      medicineCameraInputRef.current.value = ''
    }

    if (medicineGalleryInputRef.current) {
      medicineGalleryInputRef.current.value = ''
    }
  }

  const handleFileSelection = (event) => {
    const file = event.target.files?.[0]

    if (!file) {
      setError('No image selected.')
      return
    }

    if (!file.type.startsWith('image/')) {
      setError('Invalid file type. Please choose an image file.')
      event.target.value = ''
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      setError('Image larger than 4 MB. Please choose a smaller image.')
      event.target.value = ''
      return
    }

    setError('')
    setSelectedFile(file)
    setPreviewUrl((currentUrl) => {
      if (currentUrl) {
        URL.revokeObjectURL(currentUrl)
      }
      return URL.createObjectURL(file)
    })
    event.target.value = ''
  }

  const handleAnalyse = async () => {
    if (!selectedFile) {
      setError('No image selected.')
      return
    }

    setError('')
    setScreen('loading')

    try {
      const result = await analyzePrescription(selectedFile)
      setAnalysisResult(result)
      setScreen('result')
    } catch (fetchError) {
      setAnalysisResult(null)
      setError(fetchError.message || 'Unable to analyze the prescription image.')
      setScreen('home')
    }
  }

  const handleScanAnother = () => {
    clearSelectedImage()
    clearMedicineImage()
    setAnalysisResult(null)
    setVerificationResult(null)
    setScreen('home')
  }

  const handleMedicineSelection = (event) => {
    const file = event.target.files?.[0]

    if (!file) {
      setVerificationError('No medicine image selected.')
      return
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      setVerificationError('Unsupported file type. Please upload a JPG, PNG, or WebP image.')
      event.target.value = ''
      return
    }

    if (selectedFile && medicineFile && selectedFile.size + medicineFile.size > MAX_FILE_SIZE) {
      setVerificationError('The combined image size exceeds 4 MB. Please choose smaller images.')
      event.target.value = ''
      return
    }

    if (selectedFile && file.size + selectedFile.size > MAX_FILE_SIZE) {
      setVerificationError('The combined image size exceeds 4 MB. Please choose smaller images.')
      event.target.value = ''
      return
    }

    setVerificationError('')
    setMedicineFile(file)
    setMedicinePreviewUrl((currentUrl) => {
      if (currentUrl) {
        URL.revokeObjectURL(currentUrl)
      }
      return URL.createObjectURL(file)
    })
    event.target.value = ''
  }

  const handleVerification = async () => {
    if (!selectedFile || !medicineFile) {
      setVerificationError('Please select both the prescription image and the medicine package image.')
      return
    }

    const combinedSize = selectedFile.size + medicineFile.size
    if (combinedSize > MAX_FILE_SIZE) {
      setVerificationError('The combined image size exceeds 4 MB. Please choose smaller images.')
      return
    }

    setVerificationError('')
    setIsVerifying(true)

    try {
      const result = await verifyMedicine(selectedFile, medicineFile)
      setVerificationResult(result)
    } catch (verificationErrorObject) {
      setVerificationError(
        verificationErrorObject.message || 'Unable to compare the medicine package with the prescription.',
      )
      setVerificationResult(null)
    } finally {
      setIsVerifying(false)
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-mark">M</div>
        <div>
          <p className="brand-kicker">MedDecode</p>
          <h1>Prescription scanner</h1>
        </div>
      </header>

      {screen === 'home' && (
        <main className="page home-page">
          <section className="scan-card">
            <p className="eyebrow">Upload prescription</p>
            <h2>Take or select a clear photo</h2>

            <div className="upload-grid">
              <label className="upload-button primary-button">
                <span>Take photo</span>
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileSelection}
                />
              </label>

              <label className="upload-button secondary-button">
                <span>Open gallery</span>
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelection}
                />
              </label>
            </div>

            {error && <p className="error-message">{error}</p>}

            {selectedFile && previewUrl && (
              <div className="preview-panel">
                <img src={previewUrl} alt="Selected prescription preview" className="preview-image" />

                <div className="file-row">
                  <div>
                    <p className="file-label">Selected image</p>
                    <p className="file-name">{selectedFile.name}</p>
                  </div>

                  <button type="button" className="ghost-button" onClick={clearSelectedImage}>
                    Remove
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              className="primary-action"
              onClick={handleAnalyse}
              disabled={!selectedFile}
            >
              Analyse prescription
            </button>
          </section>

          <aside className="safety-box" aria-label="Safety notice">
            <p className="safety-title">Safety notice</p>
            <p>
              This tool is designed for educational use only. Always verify with a qualified
              healthcare professional before acting on medication details.
            </p>
          </aside>
        </main>
      )}

      {screen === 'loading' && (
        <main className="page loading-page">
          <div className="loading-card">
            <div className="spinner" aria-label="Loading" />
            <h2>Analyzing prescription</h2>
            <p>Please wait while we review the medication details.</p>
          </div>

          <aside className="safety-box" aria-label="Safety notice">
            <p className="safety-title">Safety notice</p>
            <p>
              This tool is designed for educational use only. Always verify with a qualified
              healthcare professional before acting on medication details.
            </p>
          </aside>
        </main>
      )}

      {screen === 'result' && (
        <main className="page result-page">
          <section className="result-card">
            <div className="result-header">
              <span className="result-badge">Result ready</span>
              <button type="button" className="ghost-button" onClick={handleScanAnother}>
                Scan another
              </button>
            </div>

            <h2>Medication summary</h2>

            {previewUrl && (
              <img src={previewUrl} alt="Analyzed prescription" className="result-image" />
            )}

            {analysisResult && (
              <div className="result-summary">
                <div className="result-row">
                  <span className="label">Medicine</span>
                  <span className="value">{analysisResult.detectedMedicine || 'Not available'}</span>
                </div>
                <div className="result-row">
                  <span className="label">Generic</span>
                  <span className="value">{analysisResult.genericName || 'Not stated'}</span>
                </div>
                <div className="result-row">
                  <span className="label">Instructions</span>
                  <span className="value">
                    {analysisResult.prescriptionInstruction || 'Instructions not available'}
                  </span>
                </div>
                <div className="result-row">
                  <span className="label">Timing</span>
                  <span className="value">{analysisResult.timing || 'Not stated'}</span>
                </div>
                <div className="result-row">
                  <span className="label">Match</span>
                  <span className="value">{analysisResult.medicineMatch || 'Unclear'}</span>
                </div>
                <div className="result-row">
                  <span className="label">Confidence</span>
                  <span className="value">
                    {Math.round((Number(analysisResult.confidence) || 0) * 100)}%
                  </span>
                </div>
                {(Array.isArray(analysisResult.warnings) && analysisResult.warnings.length > 0) && (
                  <div className="result-row">
                    <span className="label">Warnings</span>
                    <span className="value">{analysisResult.warnings.join(' ')}</span>
                  </div>
                )}
                <div className="result-row disclaimer-row">
                  <span className="label">Disclaimer</span>
                  <span className="value">
                    {analysisResult.disclaimer ||
                      'MedDecode does not diagnose, change prescriptions, or independently recommend medicine substitution.'}
                  </span>
                </div>
              </div>
            )}

            <div className="verification-panel">
              <h3>Verify your medicine</h3>
              <p className="verification-copy">
                Please capture a clear image of the medicine package so the name and strength are visible.
              </p>

              <div className="upload-grid verification-grid">
                <label className="upload-button primary-button">
                  <span>Take package photo</span>
                  <input
                    ref={medicineCameraInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    capture="environment"
                    onChange={handleMedicineSelection}
                  />
                </label>

                <label className="upload-button secondary-button">
                  <span>Choose package</span>
                  <input
                    ref={medicineGalleryInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleMedicineSelection}
                  />
                </label>
              </div>

              {verificationError && <p className="error-message">{verificationError}</p>}

              {medicineFile && medicinePreviewUrl && (
                <div className="preview-panel">
                  <img src={medicinePreviewUrl} alt="Selected medicine package preview" className="preview-image" />

                  <div className="file-row">
                    <div>
                      <p className="file-label">Medicine package</p>
                      <p className="file-name">{medicineFile.name}</p>
                    </div>

                    <button type="button" className="ghost-button" onClick={clearMedicineImage}>
                      Remove
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                className="primary-action"
                onClick={handleVerification}
                disabled={!selectedFile || !medicineFile || isVerifying}
              >
                {isVerifying ? 'Comparing…' : 'Compare with prescription'}
              </button>
            </div>

            {verificationResult && (
              <div className="verification-result">
                <h3>Package comparison</h3>

                <div className="result-row">
                  <span className="label">Prescription</span>
                  <span className="value">
                    {verificationResult.prescription?.medicineName || 'Not stated'} ·{' '}
                    {verificationResult.prescription?.strength || 'Not stated'}
                  </span>
                </div>
                <div className="result-row">
                  <span className="label">Package</span>
                  <span className="value">
                    {verificationResult.package?.brandName || 'Not stated'} ·{' '}
                    {verificationResult.package?.strength || 'Not stated'}
                  </span>
                </div>
                <div className={`status-pill ${getStatusClassName(verificationResult.comparison?.overallStatus)}`}>
                  {verificationResult.comparison?.overallStatus || 'Unable to verify'}
                </div>

                <div className="comparison-grid">
                  <div className="result-row">
                    <span className="label">Name</span>
                    <span className="value">{verificationResult.comparison?.nameStatus || 'Unable to verify'}</span>
                  </div>
                  <div className="result-row">
                    <span className="label">Strength</span>
                    <span className="value">{verificationResult.comparison?.strengthStatus || 'Unable to verify'}</span>
                  </div>
                  <div className="result-row">
                    <span className="label">Dosage form</span>
                    <span className="value">{verificationResult.comparison?.dosageFormStatus || 'Unable to verify'}</span>
                  </div>
                </div>

                <div className="result-row">
                  <span className="label">Confidence</span>
                  <span className="value">
                    {Math.round((Number(verificationResult.comparison?.confidence) || 0) * 100)}%
                  </span>
                </div>

                {Array.isArray(verificationResult.comparison?.reasons) &&
                  verificationResult.comparison.reasons.length > 0 && (
                    <div className="result-row">
                      <span className="label">Reasons</span>
                      <span className="value">{verificationResult.comparison.reasons.join(' ')}</span>
                    </div>
                  )}

                <div className="result-row disclaimer-row">
                  <span className="label">Disclaimer</span>
                  <span className="value">
                    {verificationResult.disclaimer ||
                      'This comparison is only a visual check of the labels shown in the uploaded images. It does not diagnose, change prescriptions, or independently recommend medicine substitution. Please confirm any medication decision with a doctor or pharmacist before taking or changing medicine.'}
                  </span>
                </div>
              </div>
            )}

            <button type="button" className="primary-action" onClick={handleScanAnother}>
              Scan another prescription
            </button>
          </section>

          <aside className="safety-box" aria-label="Safety notice">
            <p className="safety-title">Safety notice</p>
            <p>
              This tool is designed for educational use only. Always verify with a qualified
              healthcare professional before acting on medication details.
            </p>
          </aside>
        </main>
      )}
    </div>
  )
}

export default App
