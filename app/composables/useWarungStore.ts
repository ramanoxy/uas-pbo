import {
  DetailPesanan,
  Meja,
  Menu,
  PembayaranKasir,
  PembayaranMidtrans,
  PembayaranQRIS,
  Pesanan,
  type MejaDTO,
  type MenuDTO,
  type MetodePembayaran,
  type PesananDTO,
  type StatusPesanan,
  type TipeMeja,
} from '~/models'
import { SEED_MENUS, SEED_ORDERS, SEED_TABLES } from '~/data/seed'
import { formatCurrentWib } from '~/utils/format'

const STORAGE_KEY = 'janti-park-warung-state-v3'

interface PersistedState {
  tables: MejaDTO[]
  menus: MenuDTO[]
  orders: PesananDTO[]
  orderCounter: number
}

function getInitialState(): PersistedState {
  return {
    tables: SEED_TABLES.map((t) => ({ ...t })),
    menus: SEED_MENUS.map((m) => ({ ...m })),
    orders: SEED_ORDERS.map((o) => ({ ...o })),
    orderCounter: 42,
  }
}

export function useWarungStore() {
  const tables = useState<MejaDTO[]>('jp-tables', () => getInitialState().tables)
  const menus = useState<MenuDTO[]>('jp-menus', () => getInitialState().menus)
  const orders = useState<PesananDTO[]>('jp-orders', () => getInitialState().orders)
  const orderCounter = useState<number>('jp-order-counter', () => 42)
  const hydrated = useState<boolean>('jp-hydrated', () => false)

  function saveToStorage() {
    if (!import.meta.client) return
    const payload: PersistedState = {
      tables: tables.value,
      menus: menus.value,
      orders: orders.value,
      orderCounter: orderCounter.value,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  }

  function loadFromStorage() {
    if (!import.meta.client) return
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) {
        saveToStorage()
        return
      }
      const parsed = JSON.parse(raw) as PersistedState
      if (Array.isArray(parsed.tables)) tables.value = parsed.tables
      if (Array.isArray(parsed.menus)) {
        const seedById = new Map(SEED_MENUS.map((m) => [m.idMenu, m]))
        menus.value = parsed.menus.map((m) => ({
          ...m,
          gambar: m.gambar || seedById.get(m.idMenu)?.gambar,
        }))
      }
      if (Array.isArray(parsed.orders)) orders.value = parsed.orders
      if (typeof parsed.orderCounter === 'number') orderCounter.value = parsed.orderCounter
    } catch {
      saveToStorage()
    }
  }

  function syncTableOccupancy() {
    const activeSlugs = new Set(
      orders.value
        .filter((o) => o.status !== 'SELESAI' && o.status !== 'DIBATALKAN')
        .map((o) => o.meja.slug)
    )
    tables.value = tables.value.map((t) => ({
      ...t,
      status: activeSlugs.has(t.slug) ? 'Terisi' : 'Kosong',
    }))
  }

  if (import.meta.client && !hydrated.value) {
    hydrated.value = true
    loadFromStorage()
    syncTableOccupancy()
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY) {
        loadFromStorage()
        syncTableOccupancy()
      }
    })
  }

  function findTableBySlug(slug: string): Meja {
    const found = tables.value.find((t) => t.slug === slug)
    if (found) return new Meja(found)
    const label = slug
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')
    return new Meja({
      idMeja: `TMP-${slug}`,
      nomorMeja: label,
      slug,
      tipe: slug.toLowerCase().includes('gazebo') ? 'Gazebo' : 'Meja',
      kodeQR: `https://janti-park.id/order/${slug}`,
      status: 'Terisi',
    })
  }

  function createOrder(params: {
    tableSlug: string
    items: Array<{ menu: MenuDTO; jumlah: number; catatan: string }>
    metode: MetodePembayaran
  }): Pesanan {
    const meja = findTableBySlug(params.tableSlug)
    orderCounter.value += 1
    const seq = String(orderCounter.value).padStart(3, '0')
    const kodePesanan = `JP-${seq}`
    const idPesanan = `ORD-${seq}`
    const detailItems = params.items.map((i) => new DetailPesanan(i.menu, i.jumlah, i.catatan))
    const total = detailItems.reduce((sum, d) => sum + d.hitungSubtotal(), 0)

    const pembayaran =
      params.metode === 'QRIS'
        ? new PembayaranQRIS(`TRX-${seq}`, total)
        : params.metode === 'MIDTRANS'
          ? new PembayaranMidtrans(`TRX-${seq}`, total)
          : new PembayaranKasir(`TRX-${seq}`, total, kodePesanan)

    pembayaran.prosesBayar()

    const pesanan = new Pesanan({
      idPesanan,
      kodePesanan,
      meja: meja.toJSON(),
      daftarItem: detailItems.map((d) => d.toJSON()),
      total,
      status: 'MENUNGGU_PEMBAYARAN',
      pembayaran: pembayaran.toJSON(),
      waktuPesan: formatCurrentWib(),
    })

    orders.value = [pesanan.toJSON(), ...orders.value]
    syncTableOccupancy()
    saveToStorage()
    return pesanan
  }

  function confirmPayment(idPesanan: string, midtransChannel?: string) {
    orders.value = orders.value.map((o) => {
      if (o.idPesanan !== idPesanan) return o
      const p = new Pesanan(o)
      if (midtransChannel && p.pembayaran instanceof PembayaranMidtrans) {
        p.pembayaran.midtransChannel = midtransChannel
      }
      p.pembayaran.konfirmasiLunas()
      p.ubahStatus('BARU_LUNAS')
      return p.toJSON()
    })
    syncTableOccupancy()
    saveToStorage()
  }

  function updateMidtransSession(
    idPesanan: string,
    payload: {
      snapToken: string
      redirectUrl?: string
      mode: 'SANDBOX_API' | 'SIMULASI_LOKAL'
    }
  ) {
    orders.value = orders.value.map((o) => {
      if (o.idPesanan !== idPesanan) return o
      const p = new Pesanan(o)
      if (p.pembayaran instanceof PembayaranMidtrans) {
        p.pembayaran.setSnapSession(payload)
      }
      return p.toJSON()
    })
    saveToStorage()
  }

  function expireQrisOrder(idPesanan: string) {
    orders.value = orders.value.map((o) => {
      if (o.idPesanan !== idPesanan) return o
      const p = new Pesanan(o)
      p.pembayaran.statusBayar = 'KEDALUWARSA'
      return p.toJSON()
    })
    saveToStorage()
  }

  function regenerateQris(idPesanan: string) {
    orders.value = orders.value.map((o) => {
      if (o.idPesanan !== idPesanan) return o
      const p = new Pesanan(o)
      if (p.pembayaran instanceof PembayaranQRIS) {
        p.pembayaran.buatQRBaru()
      }
      return p.toJSON()
    })
    saveToStorage()
  }

  function switchPaymentToCash(idPesanan: string) {
    orders.value = orders.value.map((o) => {
      if (o.idPesanan !== idPesanan) return o
      const p = new Pesanan(o)
      p.pembayaran = new PembayaranKasir(p.pembayaran.idTransaksi, p.total, p.kodePesanan, 'BELUM_BAYAR')
      p.status = 'MENUNGGU_PEMBAYARAN'
      return p.toJSON()
    })
    saveToStorage()
  }

  function updateOrderStatus(idPesanan: string, nextStatus: StatusPesanan) {
    orders.value = orders.value.map((o) => {
      if (o.idPesanan !== idPesanan) return o
      const p = new Pesanan(o)
      if (nextStatus === 'DIBATALKAN') {
        p.pembayaran.batalkan()
      }
      p.ubahStatus(nextStatus)
      return p.toJSON()
    })
    syncTableOccupancy()
    saveToStorage()
  }

  function toggleMenuStock(idMenu: string) {
    menus.value = menus.value.map((m) => {
      if (m.idMenu !== idMenu) return m
      const entity = new Menu(m)
      entity.ubahStok(!entity.stokTersedia)
      return entity.toJSON()
    })
    saveToStorage()
  }

  function upsertMenu(payload: Omit<MenuDTO, 'idMenu'> & { idMenu?: string }) {
    if (payload.idMenu) {
      menus.value = menus.value.map((m) =>
        m.idMenu === payload.idMenu ? new Menu({ ...m, ...payload, idMenu: m.idMenu }).toJSON() : m
      )
    } else {
      const nextNum = String(menus.value.length + 1).padStart(2, '0')
      const created = new Menu({ ...payload, idMenu: `MN-${nextNum}` })
      menus.value = [created.toJSON(), ...menus.value]
    }
    saveToStorage()
  }

  function addTable(nomorMeja: string, tipe: TipeMeja) {
    const slug = nomorMeja.toLowerCase().trim().replace(/\s+/g, '-')
    const prefix = tipe === 'Gazebo' ? 'G' : 'M'
    const idMeja = `${prefix}-${String(tables.value.length + 1).padStart(2, '0')}`
    const meja = new Meja({
      idMeja,
      nomorMeja: nomorMeja.trim(),
      slug,
      tipe,
      kodeQR: '',
      status: 'Kosong',
    })
    meja.generateQR(import.meta.client ? window.location.origin : 'https://janti-park.id')
    tables.value = [...tables.value, meja.toJSON()]
    saveToStorage()
    return meja
  }

  function resetDemoData() {
    const fresh = getInitialState()
    tables.value = fresh.tables
    menus.value = fresh.menus
    orders.value = fresh.orders
    orderCounter.value = fresh.orderCounter
    syncTableOccupancy()
    saveToStorage()
  }

  return {
    tables,
    menus,
    orders,
    findTableBySlug,
    createOrder,
    confirmPayment,
    updateMidtransSession,
    expireQrisOrder,
    regenerateQris,
    switchPaymentToCash,
    updateOrderStatus,
    toggleMenuStock,
    upsertMenu,
    addTable,
    resetDemoData,
  }
}
