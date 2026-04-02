import { useCallback, useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import { Message } from '../ui/Message.jsx'
import { TextInput } from '../ui/TextInput.jsx'
import { Button } from '../ui/Button.jsx'

const SCANNER_ID = 'inventory-scanner'

export function BarcodeScanner({
  onDetected,
  manualEnabled = true,
  manualPlaceholder = 'Enter barcode manually',
}) {
  const scannerRef = useRef(null)
  const lockRef = useRef(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isStarting, setIsStarting] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const [restartTick, setRestartTick] = useState(0)
  const [hasPermission, setHasPermission] = useState(false)
  const [manualCode, setManualCode] = useState('')

  const stopScanner = useCallback(async () => {
    if (!scannerRef.current) {
      return
    }

    try {
      const state = scannerRef.current.getState()
      if (state === 2) {
        await scannerRef.current.stop()
      }
      await scannerRef.current.clear()
    } catch {
      // Ignore cleanup errors from scanner teardown.
    }
  }, [])

  useEffect(() => {
    let isMounted = true
    const scanner = new Html5Qrcode(`${SCANNER_ID}-${restartTick}`)
    scannerRef.current = scanner

    const startScanner = async () => {
      try {
        if (isMounted) {
          setIsStarting(true)
          setErrorMessage('')
        }

        await navigator.mediaDevices.getUserMedia({ video: true })
        if (!isMounted) {
          return
        }
        setHasPermission(true)

        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decodedText) => {
            if (lockRef.current) {
              return
            }
            lockRef.current = true
            onDetected(decodedText, 'camera')
            setTimeout(() => {
              lockRef.current = false
            }, 1200)
          },
          () => {},
        )
        if (isMounted) {
          setIsReady(true)
        }
      } catch {
        if (isMounted) {
          setHasPermission(false)
          setIsReady(false)
          setErrorMessage('Camera permission denied or camera is unavailable.')
        }
      } finally {
        if (isMounted) {
          setIsStarting(false)
        }
      }
    }

    startScanner()

    return () => {
      isMounted = false
      stopScanner()
    }
  }, [onDetected, restartTick, stopScanner])

  const handleRetry = async () => {
    await stopScanner()
    setRestartTick((tick) => tick + 1)
  }

  const handleManualSubmit = (event) => {
    event.preventDefault()
    onDetected(manualCode, 'manual')
    setManualCode('')
  }

  return (
    <div className="space-y-3">
      <div
        id={`${SCANNER_ID}-${restartTick}`}
        className="overflow-hidden rounded-2xl border border-cyan-100 bg-slate-100"
      />

      {isStarting ? <Message text="Requesting camera permission..." /> : null}
      {!isStarting && hasPermission && isReady ? (
        <Message type="success" text="Camera ready. Scan barcode/QR now." />
      ) : null}
      {errorMessage ? <Message type="error" text={errorMessage} /> : null}

      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={handleRetry}>
          Retry Camera
        </Button>
      </div>

      {manualEnabled ? (
        <form
          onSubmit={handleManualSubmit}
          className="space-y-3 rounded-2xl border border-cyan-100 bg-slate-50 p-4"
        >
          <TextInput
            label="Manual Barcode Input"
            name="manualBarcode"
            value={manualCode}
            onChange={(event) => setManualCode(event.target.value)}
            placeholder={manualPlaceholder}
            required
          />
          <Button type="submit">Use Manual Barcode</Button>
        </form>
      ) : null}
    </div>
  )
}
