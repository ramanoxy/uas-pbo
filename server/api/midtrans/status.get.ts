export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const orderId = String(query.orderId || '').trim()

  if (!orderId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Parameter orderId wajib diisi.',
    })
  }

  const config = useRuntimeConfig(event)
  const serverKey = (config.midtransServerKey || '').trim()
  const isProduction = Boolean(config.public.midtransIsProduction)

  if (!serverKey) {
    return {
      mode: 'SIMULASI_LOKAL' as const,
      transaction_status: 'pending',
    }
  }

  const apiBaseUrl = isProduction
    ? `https://api.midtrans.com/v2/${encodeURIComponent(orderId)}/status`
    : `https://api.sandbox.midtrans.com/v2/${encodeURIComponent(orderId)}/status`

  const authHeader = `Basic ${Buffer.from(`${serverKey}:`).toString('base64')}`

  try {
    const data = await $fetch<Record<string, any>>(apiBaseUrl, {
      headers: {
        Accept: 'application/json',
        Authorization: authHeader,
      },
    })
    return {
      mode: 'SANDBOX_API' as const,
      ...data,
    }
  } catch (err: any) {
    throw createError({
      statusCode: 502,
      statusMessage: err?.statusMessage || 'Gagal mengecek status transaksi Midtrans.',
    })
  }
})
