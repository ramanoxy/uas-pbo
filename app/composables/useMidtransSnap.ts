import type { PesananDTO } from '~/models'

interface MidtransSnapCallbacks {
  onSuccess?: (result: Record<string, any>) => void
  onPending?: (result: Record<string, any>) => void
  onError?: (result: Record<string, any>) => void
  onClose?: () => void
}

declare global {
  interface Window {
    snap?: {
      pay: (token: string, callbacks: MidtransSnapCallbacks) => void
    }
  }
}

export interface SnapSessionResponse {
  mode: 'SANDBOX_API' | 'SIMULASI_LOKAL'
  token: string
  redirectUrl: string
  clientKey: string
  isProduction: boolean
  midtransOrderId?: string
}

let snapScriptPromise: Promise<void> | null = null

function loadMidtransSnapScript(clientKey: string, isProduction: boolean): Promise<void> {
  if (!import.meta.client) return Promise.resolve()
  if (window.snap) return Promise.resolve()
  if (snapScriptPromise) return snapScriptPromise

  snapScriptPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById('midtrans-snap-script')
    if (existing) {
      existing.addEventListener('load', () => resolve())
      return
    }

    const script = document.createElement('script')
    script.id = 'midtrans-snap-script'
    script.src = isProduction
      ? 'https://app.midtrans.com/snap/snap.js'
      : 'https://app.sandbox.midtrans.com/snap/snap.js'
    script.setAttribute('data-client-key', clientKey)
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      snapScriptPromise = null
      reject(new Error('Gagal memuat script Midtrans Snap.'))
    }
    document.head.appendChild(script)
  })

  return snapScriptPromise
}

export function useMidtransSnap() {
  const isCreating = ref(false)
  const snapError = ref<string | null>(null)

  async function createSnapSession(order: PesananDTO): Promise<SnapSessionResponse> {
    isCreating.value = true
    snapError.value = null

    try {
      const res = await $fetch<SnapSessionResponse>('/api/midtrans/snap', {
        method: 'POST',
        body: {
          orderId: order.idPesanan,
          kodePesanan: order.kodePesanan,
          tableLabel: order.meja.nomorMeja,
          tableType: order.meja.tipe,
          waktuPesan: order.waktuPesan,
          total: order.total,
          items: order.daftarItem.map((item, index) => ({
            id: `${item.menu.idMenu}-${index + 1}`,
            name: item.menu.nama,
            category: item.menu.kategori,
            note: item.catatan,
            price: item.menu.harga,
            quantity: item.jumlah,
          })),
        },
      })
      return res
    } catch (err: any) {
      snapError.value = err?.data?.statusMessage || err?.message || 'Gagal memulai Midtrans Snap.'
      throw err
    } finally {
      isCreating.value = false
    }
  }

  async function openRealSnapPopup(
    session: SnapSessionResponse,
    callbacks: MidtransSnapCallbacks
  ): Promise<void> {
    await loadMidtransSnapScript(session.clientKey, session.isProduction)
    if (!window.snap) {
      throw new Error('Midtrans Snap belum siap di browser.')
    }
    window.snap.pay(session.token, callbacks)
  }

  return {
    isCreating,
    snapError,
    createSnapSession,
    openRealSnapPopup,
  }
}
