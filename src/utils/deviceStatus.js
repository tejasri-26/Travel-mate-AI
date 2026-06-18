import { useEffect, useMemo, useState } from 'react'

export function useDeviceStatus() {
  const [status, setStatus] = useState({
    online: typeof navigator === 'undefined' ? true : navigator.onLine,
    batteryLevel: null,
    charging: null,
    effectiveType: navigator?.connection?.effectiveType || 'unknown',
    saveData: Boolean(navigator?.connection?.saveData),
    supported: {
      battery: false,
      network: Boolean(navigator?.connection)
    }
  })

  useEffect(() => {
    let batteryRef = null
    const updateOnline = () => setStatus((old) => ({ ...old, online: navigator.onLine }))
    const updateConnection = () => {
      const connection = navigator.connection
      if (!connection) return
      setStatus((old) => ({
        ...old,
        effectiveType: connection.effectiveType || 'unknown',
        saveData: Boolean(connection.saveData),
        supported: { ...old.supported, network: true }
      }))
    }
    const updateBattery = () => {
      if (!batteryRef) return
      setStatus((old) => ({
        ...old,
        batteryLevel: Math.round(batteryRef.level * 100),
        charging: batteryRef.charging,
        supported: { ...old.supported, battery: true }
      }))
    }

    window.addEventListener('online', updateOnline)
    window.addEventListener('offline', updateOnline)
    navigator.connection?.addEventListener?.('change', updateConnection)

    if (navigator.getBattery) {
      navigator.getBattery().then((battery) => {
        batteryRef = battery
        updateBattery()
        battery.addEventListener('levelchange', updateBattery)
        battery.addEventListener('chargingchange', updateBattery)
      }).catch(() => {})
    }

    return () => {
      window.removeEventListener('online', updateOnline)
      window.removeEventListener('offline', updateOnline)
      navigator.connection?.removeEventListener?.('change', updateConnection)
      if (batteryRef) {
        batteryRef.removeEventListener('levelchange', updateBattery)
        batteryRef.removeEventListener('chargingchange', updateBattery)
      }
    }
  }, [])

  const recommendedMode = useMemo(() => {
    if (!status.online) return 'low-network'
    if (status.saveData) return 'low-network'
    if (['slow-2g', '2g'].includes(status.effectiveType)) return 'low-network'
    if (status.batteryLevel !== null && status.batteryLevel <= 15 && !status.charging) return 'low-network'
    return 'normal'
  }, [status])

  return { ...status, recommendedMode }
}
