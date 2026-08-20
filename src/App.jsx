import { useEffect, useRef, useState } from 'react'
import { analyzePrescription } from './services/api'
import './App.css'

const MAX_FILE_SIZE = 4 * 1024 * 1024

function App() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [error, setError] = useState('')
  const [analysisResult, setAnalysisResult] = useState(null)
  const [screen, setScreen] = useState('home')
  const cameraInputRef = useRef(null)
  const galleryInputRef = useRef(null)

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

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
    setAnalysisResult(null)
    setScreen('home')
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
