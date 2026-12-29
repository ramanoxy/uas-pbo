interface SnapItemInput {
  id: string
  name: string
  category?: string
  note?: string
  price: number
  quantity: number
}

interface CreateSnapBody {
  orderId: string
  kodePesanan: string
  tableLabel: string
  tableType?: string
  waktuPesan?: string
  total: number
  items: SnapItemInput[]
}

export default defineEventHandler(async (event) => {
  const body = await readBody<CreateSnapBody>(event)

  if (!body?.orderId || !body?.total || body.total <= 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Payload transaksi Midtrans tidak valid.',
    })
  }

  const config = useRuntimeConfig(event)
  const serverKey = (config.midtransServerKey || '').trim()
  const clientKey = (config.public.midtransClientKey || '').trim()
  const isProduction = Boolean(config.public.midtransIsProduction)

  // Jika belum ada Server Key Midtrans, gunakan Mode Simulasi Lokal (Zero-Config)
  if (!serverKey || !clientKey) {
    const randomPart = Math.random().toString(36).slice(2, 10).toUpperCase()
    return {
      mode: 'SIMULASI_LOKAL' as const,
      token: `SIM-SNAP-${body.kodePesanan}-${randomPart}`,
      redirectUrl: '',
      clientKey: '',
      isProduction: false,
    }
  }

  const snapBaseUrl = isProduction
    ? 'https://app.midtrans.com/snap/v1/transactions'
    : 'https://app.sandbox.midtrans.com/snap/v1/transactions'

  const midtransOrderId = `${body.kodePesanan}-${Date.now()}`
  const itemDetails = (body.items || []).map((item) => {
    const cleanNote = (item.note || '').trim()
    const displayName = cleanNote ? `${item.name} (${cleanNote})` : item.name
    return {
      id: item.id.slice(0, 50),
      price: Math.round(item.price),
      quantity: item.quantity,
      name: displayName.slice(0, 50),
      category: (item.category || 'Kuliner').slice(0, 50),
      merchant_name: 'Janti Park Warung Kuliner',
    }
  })

  const grossAmount =
    itemDetails.reduce((sum, i) => sum + i.price * i.quantity, 0) || Math.round(body.total)
  const authHeader = `Basic ${Buffer.from(`${serverKey}:`).toString('base64')}`

  const notesSummary = (body.items || [])
    .filter((i) => i.note && i.note.trim().length > 0)
    .map((i) => `${i.name}: ${i.note!.trim()}`)
    .join(' | ')

  try {
    const response = await $fetch<{ token: string; redirect_url?: string }>(snapBaseUrl, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: {
        transaction_details: {
          order_id: midtransOrderId,
          gross_amount: grossAmount,
        },
        item_details: itemDetails,
        customer_details: {
          first_name: body.tableLabel.slice(0, 255),
          last_name: `#${body.kodePesanan}`,
          email: 'pengunjung@jantipark.id',
          billing_address: {
            first_name: body.tableLabel.slice(0, 255),
            address: `${body.tableLabel}, Warung Kuliner Janti Park`,
            city: 'Klaten',
            country_code: 'IDN',
          },
          shipping_address: {
            first_name: body.tableLabel.slice(0, 255),
            address: `Antar ke ${body.tableLabel} (${body.tableType || 'Meja'}), Janti Park`,
            city: 'Klaten',
            country_code: 'IDN',
          },
        },
        custom_field1: `Lokasi: ${body.tableLabel}`.slice(0, 255),
        custom_field2: `Order: #${body.kodePesanan}${body.waktuPesan ? ` · ${body.waktuPesan}` : ''}`.slice(0, 255),
        custom_field3: (notesSummary ? `Catatan: ${notesSummary}` : 'Tanpa catatan khusus').slice(0, 255),
        expiry: {
          unit: 'minutes',
          duration: 15,
        },
      },
    })

    return {
      mode: 'SANDBOX_API' as const,
      token: response.token,
      redirectUrl: response.redirect_url || '',
      clientKey,
      isProduction,
      midtransOrderId,
    }
  } catch (err: any) {
    const message =
      err?.data?.error_messages?.join(', ') ||
      err?.statusMessage ||
      'Gagal membuat transaksi Midtrans Snap Sandbox.'
    throw createError({
      statusCode: 502,
      statusMessage: message,
    })
  }
})
