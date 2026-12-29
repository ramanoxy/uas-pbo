<script setup lang="ts">
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  Cookie,
  CreditCard,
  Download,
  Fish,
  Heart,
  LayoutGrid,
  Loader2,
  Minus,
  Plus,
  QrCode,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Utensils,
  Wallet,
  Waves,
} from 'lucide-vue-next'
import type { KategoriMenu, MenuDTO, MetodePembayaran } from '~/models'
import { formatRupiah, formatShortRupiah } from '~/utils/format'

type BuyerView = 'menu' | 'detail' | 'checkout' | 'payment' | 'status'

interface CartEntry {
  id: string
  menu: MenuDTO
  jumlah: number
  catatan: string
}

const route = useRoute()
const tableSlug = computed(() => String(route.params.tableSlug || 'gazebo-05'))

const {
  menus,
  orders,
  findTableBySlug,
  createOrder,
  confirmPayment,
  updateMidtransSession,
  expireQrisOrder,
  regenerateQris,
  switchPaymentToCash,
} = useWarungStore()

const {
  isCreating: isMidtransLoading,
  snapError: midtransError,
  createSnapSession,
  openRealSnapPopup,
} = useMidtransSnap()

const currentTable = computed(() => findTableBySlug(tableSlug.value))

// Navigation & View State
const activeView = ref<BuyerView>('menu')
const selectedCategory = ref<'Semua' | KategoriMenu>('Olahan Ikan')
const selectedSubCategory = ref<string>('Semua')

const categoryNav = [
  { id: 'Semua' as const, label: 'Semua', icon: LayoutGrid },
  { id: 'Olahan Ikan' as const, label: 'Ikan', icon: Fish },
  { id: 'Lauk Pendamping' as const, label: 'Lauk', icon: Utensils },
  { id: 'Minuman' as const, label: 'Minuman', icon: Coffee },
  { id: 'Camilan' as const, label: 'Camilan', icon: Cookie },
]

const subCategories = computed(() => {
  const list =
    selectedCategory.value === 'Semua'
      ? menus.value
      : menus.value.filter((m) => m.kategori === selectedCategory.value)
  const subs = Array.from(new Set(list.map((m) => m.subKategori)))
  return ['Semua', ...subs]
})

watch(selectedCategory, () => {
  selectedSubCategory.value = 'Semua'
})

const filteredMenus = computed(() => {
  return menus.value.filter((m) => {
    const matchCat = selectedCategory.value === 'Semua' || m.kategori === selectedCategory.value
    const matchSub =
      selectedSubCategory.value === 'Semua' || m.subKategori === selectedSubCategory.value
    return matchCat && matchSub
  })
})

// Cart State (pre-warmed empty so user can add directly, or keeps state across navigation)
const cart = ref<CartEntry[]>([])
const cartTotalItems = computed(() => cart.value.reduce((s, item) => s + item.jumlah, 0))
const cartTotalPrice = computed(() =>
  cart.value.reduce((s, item) => s + item.menu.harga * item.jumlah, 0)
)

function getMenuQtyInCart(idMenu: string): number {
  return cart.value
    .filter((c) => c.menu.idMenu === idMenu)
    .reduce((sum, c) => sum + c.jumlah, 0)
}

// Item Detail State (Hero Plate + Full-Bleed Biru Muda Panel)
const detailMenu = ref<MenuDTO | null>(null)
const detailQty = ref(1)
const detailSelectedChips = ref<string[]>(['Pedas', 'Sambal Pisah'])
const detailCustomNote = ref('')
const detailLiked = ref(false)

const quickChips = computed(() => {
  if (detailMenu.value?.kategori === 'Minuman') {
    return ['Es Dipisah', 'Sedikit Es', 'Kurangi Gula', 'Hangat']
  }
  return ['Pedas', 'Sambal Pisah', 'Sedang', 'Tidak Pedas', 'Tanpa Lalapan']
})

function openDetail(menu: MenuDTO) {
  if (!menu.stokTersedia) return
  detailMenu.value = menu
  detailQty.value = 1
  detailSelectedChips.value = menu.kategori === 'Minuman' ? ['Es Dipisah'] : ['Pedas', 'Sambal Pisah']
  detailCustomNote.value = ''
  detailLiked.value = false
  activeView.value = 'detail'
}

function toggleChip(chip: string) {
  if (detailSelectedChips.value.includes(chip)) {
    detailSelectedChips.value = detailSelectedChips.value.filter((c) => c !== chip)
  } else {
    detailSelectedChips.value = [...detailSelectedChips.value, chip]
  }
}

function addDetailToCart() {
  if (!detailMenu.value) return
  const combinedNote = [...detailSelectedChips.value, detailCustomNote.value.trim()]
    .filter(Boolean)
    .join(', ')

  const existing = cart.value.find(
    (c) => c.menu.idMenu === detailMenu.value!.idMenu && c.catatan === combinedNote
  )
  if (existing) {
    existing.jumlah += detailQty.value
  } else {
    cart.value.push({
      id: `${detailMenu.value.idMenu}-${Date.now()}`,
      menu: detailMenu.value,
      jumlah: detailQty.value,
      catatan: combinedNote,
    })
  }
  activeView.value = 'menu'
}

function removeCartEntry(id: string) {
  cart.value = cart.value.filter((c) => c.id !== id)
  if (cart.value.length === 0 && activeView.value === 'checkout') {
    activeView.value = 'menu'
  }
}

// Checkout & Payment State
const selectedPaymentMethod = ref<MetodePembayaran>('MIDTRANS')
const activeOrderId = ref<string | null>(null)
const showMidtransModal = ref(false)
const midtransNotice = ref<string | null>(null)

const tableOrders = computed(() =>
  orders.value.filter((o) => o.meja.slug === currentTable.value.slug)
)

const activeOrder = computed(() => {
  if (activeOrderId.value) {
    return orders.value.find((o) => o.idPesanan === activeOrderId.value) || tableOrders.value[0] || null
  }
  return tableOrders.value[0] || null
})

async function submitCheckout() {
  if (cart.value.length === 0) return
  const created = createOrder({
    tableSlug: currentTable.value.slug,
    items: cart.value.map((c) => ({
      menu: c.menu,
      jumlah: c.jumlah,
      catatan: c.catatan,
    })),
    metode: selectedPaymentMethod.value,
  })
  activeOrderId.value = created.idPesanan
  cart.value = []
  activeView.value = 'payment'

  if (selectedPaymentMethod.value === 'MIDTRANS') {
    await launchMidtransPayment()
  }
}

async function launchMidtransPayment() {
  if (!activeOrder.value) return
  midtransNotice.value = null
  try {
    const session = await createSnapSession(activeOrder.value)
    updateMidtransSession(activeOrder.value.idPesanan, {
      snapToken: session.token,
      redirectUrl: session.redirectUrl,
      mode: session.mode,
    })

    if (session.mode === 'SANDBOX_API') {
      await openRealSnapPopup(session, {
        onSuccess: (result) => {
          const channel = result?.payment_type
            ? String(result.payment_type).replace(/_/g, ' ').toUpperCase()
            : 'Midtrans Sandbox'
          if (activeOrder.value) {
            confirmPayment(activeOrder.value.idPesanan, channel)
            activeView.value = 'status'
          }
        },
        onPending: () => {
          midtransNotice.value =
            'Pembayaran berstatus pending. Klik tombol di bawah untuk membuka kembali popup Midtrans.'
        },
        onError: () => {
          midtransNotice.value = 'Pembayaran Midtrans gagal diproses. Silakan coba lagi.'
        },
        onClose: () => {
          midtransNotice.value =
            'Popup Midtrans ditutup sebelum selesai. Kamu bisa membukanya kembali kapan saja.'
        },
      })
    } else {
      showMidtransModal.value = true
    }
  } catch {
    midtransNotice.value =
      midtransError.value || 'Gagal terhubung ke Midtrans. Coba lagi atau ubah ke Bayar di Kasir.'
  }
}

function handleMidtransSimSuccess(channelLabel: string) {
  showMidtransModal.value = false
  if (!activeOrder.value) return
  confirmPayment(activeOrder.value.idPesanan, channelLabel)
  activeView.value = 'status'
}

function handleMidtransSimPending() {
  showMidtransModal.value = false
  midtransNotice.value =
    'Simulasi pembayaran ditunda (Pending). Klik "Buka Midtrans Snap" untuk melanjutkan pembayaran.'
}

function handleMidtransSimExpire() {
  showMidtransModal.value = false
  if (!activeOrder.value) return
  expireQrisOrder(activeOrder.value.idPesanan)
}

function simulateQrisPaid() {
  if (!activeOrder.value) return
  confirmPayment(activeOrder.value.idPesanan)
  activeView.value = 'status'
}

function simulateQrisExpired() {
  if (!activeOrder.value) return
  expireQrisOrder(activeOrder.value.idPesanan)
}

function handleRegenerateQris() {
  if (!activeOrder.value) return
  regenerateQris(activeOrder.value.idPesanan)
}

function handleSwitchToCash() {
  if (!activeOrder.value) return
  switchPaymentToCash(activeOrder.value.idPesanan)
}

// Countdown display for QRIS
const remainingText = ref('09:42')
let timerHandle: ReturnType<typeof setInterval> | null = null

function updateCountdown() {
  if (!activeOrder.value?.pembayaran.expiredAt) return
  const diff = Math.max(0, Math.floor((activeOrder.value.pembayaran.expiredAt - Date.now()) / 1000))
  const m = String(Math.floor(diff / 60)).padStart(2, '0')
  const s = String(diff % 60).padStart(2, '0')
  remainingText.value = `${m}:${s}`
}

onMounted(() => {
  updateCountdown()
  timerHandle = setInterval(updateCountdown, 1000)
})
onBeforeUnmount(() => {
  if (timerHandle) clearInterval(timerHandle)
})

const progressSteps = computed(() => {
  const status = activeOrder.value?.status
  const stepIndex =
    status === 'MENUNGGU_PEMBAYARAN'
      ? 0
      : status === 'BARU_LUNAS'
        ? 1
        : status === 'DIMASAK'
          ? 1
          : status === 'SIAP_DIANTAR'
            ? 2
            : status === 'SELESAI'
              ? 3
              : 0

  return [
    {
      label: 'Menunggu Konfirmasi',
      desc:
        status === 'MENUNGGU_PEMBAYARAN'
          ? 'Selesaikan pembayaran agar pesanan segera dimasak'
          : `Pembayaran terverifikasi · ${activeOrder.value?.waktuPesan || ''}`,
      state: stepIndex > 0 ? 'done' : 'active',
    },
    {
      label: 'Sedang Diproses',
      desc:
        status === 'DIMASAK'
          ? 'Dapur Janti Park sedang memasak pesananmu'
          : status === 'BARU_LUNAS'
            ? 'Pesanan lunas, menunggu dapur mulai memasak'
            : 'Pesanan dimasak segar di dapur',
      state: stepIndex > 1 ? 'done' : stepIndex === 1 ? 'active' : 'pending',
    },
    {
      label: 'Siap Diantar',
      desc: `Petugas mengantar langsung ke ${currentTable.value.nomorMeja}`,
      state: stepIndex > 2 ? 'done' : stepIndex === 2 ? 'active' : 'pending',
    },
    {
      label: 'Selesai',
      desc: 'Selamat menikmati hidangan di Janti Park!',
      state: stepIndex >= 3 ? 'done' : 'pending',
    },
  ]
})

function openOrdersTracker() {
  if (activeOrder.value) {
    activeView.value =
      activeOrder.value.status === 'MENUNGGU_PEMBAYARAN' ? 'payment' : 'status'
  }
}
</script>

<template>
  <div class="min-h-screen bg-[#ECE7DC] sm:py-6">
    <!-- Mobile Web Container (390-430px centered on desktop, full screen on mobile) -->
    <div
      class="relative mx-auto flex min-h-screen w-full max-w-[420px] flex-col overflow-hidden bg-[#F7F4ED] sm:min-h-[844px] sm:rounded-[32px] sm:border sm:border-[#E5E0D5] sm:shadow-2xl"
    >
      <!-- ========================================================= -->
      <!-- SHARED EDITORIAL HEADER + BIRU MUDA CATEGORY BAR (Menu & Detail) -->
      <!-- ========================================================= -->
      <template v-if="activeView === 'menu' || activeView === 'detail'">
        <header class="grid grid-cols-[1fr_auto_1fr] items-center bg-[#F7F4ED] px-4 pt-3.5 pb-3">
          <!-- Left: Table / Gazebo Identity -->
          <button
            type="button"
            class="flex min-h-[44px] flex-col items-start justify-center justify-self-start text-left transition active:scale-95"
            @click="activeView = 'menu'"
          >
            <span class="text-[10px] font-bold tracking-wider text-[#475569] uppercase">
              Lokasi Anda
            </span>
            <span class="text-[15px] font-extrabold leading-tight tracking-tight text-[#0369A1]">
              {{ currentTable.nomorMeja }}
            </span>
          </button>

          <!-- Dead-Center: Janti Park Brand Identity (always 100% centered) -->
          <button
            type="button"
            class="flex flex-col items-center justify-center justify-self-center transition active:scale-95"
            title="Warung Kuliner Janti Park"
            @click="activeView = 'menu'"
          >
            <div
              class="relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#0284C7] bg-[#E0F2FE] shadow-sm"
            >
              <Waves class="h-5 w-5 text-[#0369A1]" />
              <span
                class="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#F7F4ED] bg-[#FACC15]"
              />
            </div>
            <span class="mt-0.5 text-[11px] font-extrabold tracking-tight text-[#0369A1]">
              Janti Park
            </span>
          </button>

          <!-- Right: Pesanan Saya / Cart Button (>= 44px target) -->
          <button
            type="button"
            class="relative flex min-h-[44px] min-w-[44px] flex-col items-center justify-center justify-self-end rounded-xl px-1.5 text-[#0369A1] transition hover:bg-[#E0F2FE]/60 active:scale-95"
            @click="cartTotalItems > 0 ? (activeView = 'checkout') : openOrdersTracker()"
          >
            <div class="relative">
              <ShoppingBag class="h-5 w-5" />
              <span
                v-if="cartTotalItems > 0 || tableOrders.length > 0"
                :key="cartTotalItems || tableOrders.length"
                class="animate-badge-pop absolute -top-2 -right-2.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#E05A47] px-1 text-[11px] font-bold text-white tabular-nums"
              >
                {{ cartTotalItems > 0 ? cartTotalItems : tableOrders.length }}
              </span>
            </div>
            <span class="mt-0.5 text-[10px] font-bold text-[#0369A1]">Pesanan</span>
          </button>
        </header>

        <!-- Full-Width Biru Muda Category Icon Bar -->
        <nav class="grid grid-cols-5 bg-[#0284C7] px-2 py-2.5 text-white shadow-sm">
          <button
            v-for="cat in categoryNav"
            :key="cat.id"
            type="button"
            class="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl transition"
            :class="
              selectedCategory === cat.id
                ? 'bg-white/15 font-bold text-white'
                : 'text-white/80 hover:text-white'
            "
            @click="
              selectedCategory = cat.id;
              activeView = 'menu'
            "
          >
            <component :is="cat.icon" class="h-5 w-5" />
            <span class="text-[11px] leading-none">{{ cat.label }}</span>
            <span
              v-if="selectedCategory === cat.id"
              class="h-1 w-4 rounded-full bg-[#FACC15]"
            />
          </button>
        </nav>
      </template>

      <!-- ========================================================= -->
      <!-- VIEW 1: BUYER / MENU (Editorial 2-Column Grid)            -->
      <!-- ========================================================= -->
      <main v-if="activeView === 'menu'" class="flex-1 px-4 pt-5 pb-28">
        <!-- Centered Category Title -->
        <h1 class="text-center text-[22px] font-extrabold tracking-tight text-[#0369A1]">
          {{ selectedCategory === 'Semua' ? 'Semua Menu' : selectedCategory }}
        </h1>

        <!-- Sub-Filter Tabs with Coral-Red Underline -->
        <div class="mt-3 flex items-center justify-center gap-5 overflow-x-auto pb-1 no-scrollbar">
          <button
            v-for="sub in subCategories"
            :key="sub"
            type="button"
            class="relative min-h-[36px] pb-1.5 text-sm font-semibold transition whitespace-nowrap"
            :class="
              selectedSubCategory === sub
                ? 'text-[#0F172A]'
                : 'text-[#475569] hover:text-[#0369A1]'
            "
            @click="selectedSubCategory = sub"
          >
            {{ sub }}
            <span
              v-if="selectedSubCategory === sub"
              class="absolute right-0 bottom-0 left-0 h-[2.5px] rounded-full bg-[#E05A47]"
            />
          </button>
        </div>

        <!-- 2-Column Editorial Menu Grid -->
        <div :key="`${selectedCategory}-${selectedSubCategory}`" class="mt-5 grid grid-cols-2 gap-x-3.5 gap-y-6">
          <button
            v-for="(item, idx) in filteredMenus"
            :key="item.idMenu"
            type="button"
            class="animate-card-enter group flex flex-col text-left transition-transform duration-200 active:scale-[0.97]"
            :style="{ animationDelay: `${idx * 55}ms` }"
            :class="item.stokTersedia ? 'cursor-pointer' : 'cursor-not-allowed'"
            :disabled="!item.stokTersedia"
            @click="openDetail(item)"
          >
            <!-- Top Biru Muda Block with Overlapping Circular Plate -->
            <div
              class="relative mb-6 h-[126px] w-full rounded-2xl px-3 pt-2.5 transition"
              :class="[
                !item.stokTersedia
                  ? 'bg-[#0284C7]/35'
                  : getMenuQtyInCart(item.idMenu) > 0
                    ? 'bg-[#0284C7] ring-2 ring-[#E05A47]'
                    : 'bg-[#0284C7] group-hover:bg-[#0369A1]',
              ]"
            >
              <!-- Clipped decorative soft light-blue wave highlight (never bleeds outside card!) -->
              <div class="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
                <div class="absolute -top-5 -right-5 h-24 w-24 rounded-full bg-[#38BDF8]/30" />
                <div class="absolute -bottom-8 -left-6 h-20 w-20 rounded-full bg-white/10" />
              </div>

              <!-- Top Status + Price Row -->
              <div class="relative z-10 flex items-center justify-between gap-1">
                <span
                  v-if="!item.stokTersedia"
                  class="rounded-full bg-[#FEE2E2] px-2 py-0.5 text-[11px] font-bold text-[#991B1B]"
                >
                  Habis
                </span>
                <span
                  v-else-if="getMenuQtyInCart(item.idMenu) > 0"
                  class="rounded-full bg-[#E05A47] px-2 py-0.5 text-[10px] font-bold text-white"
                >
                  {{ getMenuQtyInCart(item.idMenu) }}× di keranjang
                </span>
                <span
                  v-else
                  class="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-white"
                >
                  Tersedia
                </span>

                <span
                  class="text-xs font-extrabold tabular-nums"
                  :class="item.stokTersedia ? 'text-white' : 'text-[#0F172A]/70'"
                >
                  {{ formatShortRupiah(item.harga) }}
                </span>
              </div>

              <!-- Overlapping Circular Plate Photo Slot -->
              <div class="absolute -bottom-4 left-1/2 z-10 -translate-x-1/2">
                <div class="relative">
                  <DishVisual
                    :visual-key="item.visualKey"
                    :gambar="item.gambar"
                    :alt="item.nama"
                    size="md"
                    :dimmed="!item.stokTersedia"
                    class="group-hover:-translate-y-1 group-hover:scale-[1.06] group-hover:rotate-2"
                  />
                  <span
                    v-if="getMenuQtyInCart(item.idMenu) > 0"
                    class="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#E05A47] text-xs font-bold text-white tabular-nums shadow"
                  >
                    {{ getMenuQtyInCart(item.idMenu) }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Dish Title + 2-Line Description + Coral Arrow -->
            <h2
              class="mt-1 text-[15px] font-bold leading-snug"
              :class="item.stokTersedia ? 'text-[#0369A1]' : 'text-[#475569]'"
            >
              {{ item.nama }}
            </h2>
            <div class="mt-1 flex items-end justify-between gap-1.5">
              <p class="line-clamp-2 text-xs leading-relaxed text-[#475569]">
                {{ item.deskripsi }}
              </p>
              <ArrowRight
                v-if="item.stokTersedia"
                class="h-4 w-4 shrink-0 text-[#E05A47] transition-transform group-hover:translate-x-0.5"
              />
            </div>
          </button>
        </div>

        <!-- Active Orders Recovery Banner (Zero-Login) -->
        <div
          v-if="tableOrders.length > 0 && cartTotalItems === 0"
          class="mt-7 rounded-2xl border border-[#0284C7]/25 bg-[#E0F2FE]/70 p-3.5"
        >
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-xs font-bold text-[#0369A1]">
                Ada {{ tableOrders.length }} pesanan aktif di {{ currentTable.nomorMeja }}
              </p>
              <p class="text-xs text-[#475569]">
                Terbaru: #{{ tableOrders[0]?.kodePesanan }} · {{ formatRupiah(tableOrders[0]?.total || 0) }}
              </p>
            </div>
            <button
              type="button"
              class="min-h-[40px] rounded-xl bg-[#0284C7] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0369A1]"
              @click="openOrdersTracker"
            >
              Pantau
            </button>
          </div>
        </div>
      </main>

      <!-- Floating Sticky Cart Bar with Spring Pop-Up -->
      <Transition name="cart-pop">
        <div
          v-if="activeView === 'menu' && cartTotalItems > 0"
          class="sticky right-0 bottom-0 left-0 z-30 bg-gradient-to-t from-[#F7F4ED] via-[#F7F4ED]/95 to-transparent px-4 pt-3 pb-4"
        >
          <button
            type="button"
            class="flex min-h-[60px] w-full items-center justify-between rounded-2xl bg-[#0284C7] px-4 py-3 text-white shadow-[0_12px_28px_rgba(2,132,199,0.35)] transition duration-200 hover:bg-[#0369A1] active:scale-[0.98]"
            @click="activeView = 'checkout'"
          >
            <div class="flex items-center gap-3">
              <span
                :key="cartTotalItems"
                class="animate-badge-pop rounded-full bg-[#FACC15] px-2.5 py-1 text-xs font-extrabold text-[#0F172A] tabular-nums"
              >
                {{ cartTotalItems }} item
              </span>
              <span class="text-base font-extrabold tabular-nums">
                {{ formatRupiah(cartTotalPrice) }}
              </span>
            </div>
            <span class="inline-flex items-center gap-1.5 text-sm font-bold">
              <span>Lihat Pesanan</span>
              <ArrowRight class="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </button>
        </div>
      </Transition>

      <!-- ========================================================= -->
      <!-- VIEW 2: BUYER / ITEM DETAIL (Hero Plate + Biru Muda Panel)-->
      <!-- ========================================================= -->
      <Transition name="view-slide">
        <main v-if="activeView === 'detail' && detailMenu" class="flex flex-1 flex-col">
          <!-- Top Warm Cream Hero Half -->
          <div class="relative flex flex-col items-center px-4 pt-3 pb-5">
            <div class="flex w-full items-center justify-between">
              <button
                type="button"
                class="flex h-11 w-11 items-center justify-center rounded-full text-[#E05A47] transition hover:bg-[#E05A47]/10 active:scale-90"
                aria-label="Kembali ke menu"
                @click="activeView = 'menu'"
              >
                <ArrowLeft class="h-6 w-6" />
              </button>
            </div>

            <DishVisual
              :key="detailMenu.idMenu"
              :visual-key="detailMenu.visualKey"
              :gambar="detailMenu.gambar"
              :alt="detailMenu.nama"
              size="hero"
              class="animate-hero-plate -mt-2"
            />

            <div class="mt-5 flex w-full items-center justify-between gap-2">
              <h1 class="text-[22px] font-extrabold tracking-tight text-[#0369A1]">
                {{ detailMenu.nama }}
              </h1>
              <button
                type="button"
                class="flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-[#E05A47]/10 active:scale-90"
                aria-label="Favorit"
                @click="detailLiked = !detailLiked"
              >
                <Heart
                  class="h-6 w-6 text-[#E05A47] transition-transform duration-200"
                  :class="detailLiked ? 'animate-badge-pop fill-[#E05A47] scale-110' : ''"
                />
              </button>
            </div>
          </div>

        <!-- Bottom Full-Bleed Biru Muda Detail Panel -->
        <div class="flex flex-1 flex-col justify-between bg-[#0284C7] px-5 pt-5 pb-6 text-white">
          <div>
            <!-- Metadata Row -->
            <div class="flex items-center justify-between text-xs font-semibold text-[#E0F2FE]">
              <span>{{ detailMenu.porsi }} · {{ detailMenu.kategori }}</span>
              <span class="inline-flex items-center gap-1">
                <Heart class="h-3.5 w-3.5 fill-white/80 text-white" />
                {{ detailMenu.favoritCount + (detailLiked ? 1 : 0) }} · Favorit
              </span>
            </div>

            <!-- Description -->
            <p class="mt-3 text-base leading-relaxed text-white">
              {{ detailMenu.deskripsi }}
            </p>

            <!-- Quick-Note Chips -->
            <div class="mt-4">
              <p class="text-xs font-semibold text-[#E0F2FE]">Catatan Cepat (ketuk untuk pilih)</p>
              <div class="mt-2 flex flex-wrap gap-2">
                <button
                  v-for="chip in quickChips"
                  :key="chip"
                  type="button"
                  class="inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition"
                  :class="
                    detailSelectedChips.includes(chip)
                      ? 'bg-[#F7F4ED] text-[#0369A1] shadow-sm'
                      : 'border border-white/50 bg-white/10 text-white hover:bg-white/20'
                  "
                  @click="toggleChip(chip)"
                >
                  <Check v-if="detailSelectedChips.includes(chip)" class="h-3.5 w-3.5" />
                  <span>{{ chip }}</span>
                </button>
              </div>
            </div>

            <!-- Optional Free-Text Note -->
            <input
              v-model="detailCustomNote"
              type="text"
              placeholder="Catatan tambahan (opsional)..."
              class="mt-3 min-h-[44px] w-full rounded-xl border border-white/35 bg-white/10 px-3.5 py-2 text-sm text-white placeholder:text-white/70 focus:border-white focus:outline-none"
            >
          </div>

          <!-- Price + Signature Bottom Action Row -->
          <div class="mt-5">
            <p class="text-right text-[28px] font-extrabold leading-tight tracking-tight tabular-nums">
              {{ formatRupiah(detailMenu.harga * detailQty) }}
            </p>

            <div class="mt-3 flex items-center gap-3">
              <!-- Pill Outline Quantity Stepper -->
              <div
                class="flex min-h-[48px] w-[140px] shrink-0 items-center justify-between rounded-full border-2 border-white/80 px-2"
              >
                <button
                  type="button"
                  class="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/15"
                  aria-label="Kurangi porsi"
                  @click="detailQty = Math.max(1, detailQty - 1)"
                >
                  <Minus class="h-4 w-4" />
                </button>
                <span class="text-base font-extrabold tabular-nums">{{ detailQty }}</span>
                <button
                  type="button"
                  class="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/15"
                  aria-label="Tambah porsi"
                  @click="detailQty += 1"
                >
                  <Plus class="h-4 w-4" />
                </button>
              </div>

              <!-- Crisp Warm Cream Pill CTA -->
              <button
                type="button"
                class="min-h-[48px] flex-1 rounded-full bg-[#F7F4ED] px-5 py-3 text-base font-extrabold text-[#0F172A] shadow-md transition duration-200 hover:bg-white active:scale-[0.97]"
                @click="addDetailToCart"
              >
                Tambah Pesanan
              </button>
            </div>
          </div>
        </div>
        </main>
      </Transition>

      <!-- ========================================================= -->
      <!-- VIEW 3: BUYER / CHECKOUT (No Buyer Name Input)            -->
      <!-- ========================================================= -->
      <template v-if="activeView === 'checkout'">
        <header class="flex items-center gap-2 border-b border-[#E5E0D5] bg-white px-3 py-3">
          <button
            type="button"
            class="inline-flex min-h-[44px] items-center gap-1 rounded-xl px-2 text-sm font-bold text-[#0369A1] hover:bg-[#E0F2FE]/60"
            @click="activeView = 'menu'"
          >
            <ArrowLeft class="h-5 w-5" />
            <span>Kembali</span>
          </button>
          <h1 class="text-lg font-bold text-[#0F172A]">Konfirmasi Pesanan</h1>
        </header>

        <main class="flex-1 space-y-4 px-4 py-4 pb-28">
          <!-- Table Confirmation Banner (Zero-Login, No Name Field) -->
          <div class="rounded-2xl border border-[#0284C7]/40 bg-[#E0F2FE] px-4 py-3.5">
            <p class="text-base font-extrabold text-[#0369A1]">
              Pesanan untuk {{ currentTable.nomorMeja }}
            </p>
            <p class="mt-0.5 text-xs font-medium text-[#0369A1]/85">
              Langsung diantar ke tempat duduk · Tanpa perlu login atau isi nama
            </p>
          </div>

          <!-- Itemized Summary Card -->
          <section class="rounded-2xl border border-[#E5E0D5] bg-white p-4 shadow-sm">
            <h2 class="text-sm font-bold text-[#0F172A]">Ringkasan Pesanan</h2>
            <div class="mt-3 divide-y divide-[#E5E0D5]">
              <div v-for="entry in cart" :key="entry.id" class="py-3 first:pt-0 last:pb-0">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <p class="text-base font-semibold text-[#0F172A]">
                      {{ entry.jumlah }}× {{ entry.menu.nama }}
                    </p>
                    <p
                      v-if="entry.catatan"
                      class="mt-1 inline-block rounded-lg bg-[#FEF3C7] px-2 py-0.5 text-xs font-semibold text-[#92400E]"
                    >
                      Catatan: {{ entry.catatan }}
                    </p>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="text-sm font-bold text-[#0F172A] tabular-nums">
                      {{ formatRupiah(entry.menu.harga * entry.jumlah) }}
                    </span>
                    <button
                      type="button"
                      class="flex h-9 w-9 items-center justify-center rounded-lg text-[#991B1B] hover:bg-[#FEE2E2]"
                      aria-label="Hapus item"
                      @click="removeCartEntry(entry.id)"
                    >
                      <Trash2 class="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="mt-4 flex items-center justify-between border-t border-dashed border-[#E5E0D5] pt-3">
              <span class="text-sm font-semibold text-[#475569]">Total Tagihan</span>
              <span class="text-xl font-extrabold text-[#0369A1] tabular-nums">
                {{ formatRupiah(cartTotalPrice) }}
              </span>
            </div>
          </section>

          <!-- Payment Method Selection (3 Large Radio Cards) -->
          <section class="space-y-2.5">
            <h2 class="text-sm font-bold text-[#0F172A]">Pilih Metode Pembayaran</h2>

            <button
              type="button"
              class="flex min-h-[78px] w-full items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition"
              :class="
                selectedPaymentMethod === 'MIDTRANS'
                  ? 'border-[#0284C7] bg-[#E0F2FE]/60'
                  : 'border-[#E5E0D5] bg-white'
              "
              @click="selectedPaymentMethod = 'MIDTRANS'"
            >
              <div
                class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2"
                :class="
                  selectedPaymentMethod === 'MIDTRANS'
                    ? 'border-[#0284C7] bg-[#0284C7]'
                    : 'border-[#94A3B8]'
                "
              >
                <span v-if="selectedPaymentMethod === 'MIDTRANS'" class="h-2 w-2 rounded-full bg-white" />
              </div>
              <div class="flex-1">
                <div class="flex items-center justify-between gap-2">
                  <span class="inline-flex items-center gap-1.5 text-base font-bold text-[#0F172A]">
                    <CreditCard class="h-4 w-4 text-[#0369A1]" />
                    Midtrans Snap
                  </span>
                  <span class="rounded-full bg-[#0B2239] px-2 py-0.5 text-[10px] font-bold text-[#FACC15]">
                    Sandbox
                  </span>
                </div>
                <p class="mt-1 text-xs text-[#475569]">
                  GoPay, QRIS, Virtual Account (BCA/BNI/BRI), ShopeePay &amp; Kartu Kredit · Simulasi gateway
                </p>
              </div>
            </button>

            <button
              type="button"
              class="flex min-h-[78px] w-full items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition"
              :class="
                selectedPaymentMethod === 'QRIS'
                  ? 'border-[#0284C7] bg-[#E0F2FE]/60'
                  : 'border-[#E5E0D5] bg-white'
              "
              @click="selectedPaymentMethod = 'QRIS'"
            >
              <div
                class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2"
                :class="
                  selectedPaymentMethod === 'QRIS'
                    ? 'border-[#0284C7] bg-[#0284C7]'
                    : 'border-[#94A3B8]'
                "
              >
                <span v-if="selectedPaymentMethod === 'QRIS'" class="h-2 w-2 rounded-full bg-white" />
              </div>
              <div class="flex-1">
                <div class="flex items-center justify-between gap-2">
                  <span class="inline-flex items-center gap-1.5 text-base font-bold text-[#0F172A]">
                    <QrCode class="h-4 w-4 text-[#0369A1]" />
                    QRIS (Bayar Langsung via HP)
                  </span>
                  <span class="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-bold text-[#166534]">
                    Tercepat
                  </span>
                </div>
                <p class="mt-1 text-xs text-[#475569]">
                  Scan QRIS dinamis sesuai total tagihan · Otomatis terkonfirmasi lunas
                </p>
              </div>
            </button>

            <button
              type="button"
              class="flex min-h-[78px] w-full items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition"
              :class="
                selectedPaymentMethod === 'KASIR'
                  ? 'border-[#0284C7] bg-[#E0F2FE]/60'
                  : 'border-[#E5E0D5] bg-white'
              "
              @click="selectedPaymentMethod = 'KASIR'"
            >
              <div
                class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2"
                :class="
                  selectedPaymentMethod === 'KASIR'
                    ? 'border-[#0284C7] bg-[#0284C7]'
                    : 'border-[#94A3B8]'
                "
              >
                <span v-if="selectedPaymentMethod === 'KASIR'" class="h-2 w-2 rounded-full bg-white" />
              </div>
              <div class="flex-1">
                <span class="inline-flex items-center gap-1.5 text-base font-bold text-[#0F172A]">
                  <Wallet class="h-4 w-4 text-[#92400E]" />
                  Bayar di Kasir (Tunai)
                </span>
                <p class="mt-1 text-xs text-[#475569]">
                  Tunjukkan kode pesanan ke kasir · Pesanan dimasak setelah pembayaran lunas
                </p>
              </div>
            </button>
          </section>
        </main>

        <!-- Bottom Sticky Checkout CTA -->
        <div class="sticky right-0 bottom-0 left-0 border-t border-[#E5E0D5] bg-white p-4">
          <button
            type="button"
            class="min-h-[48px] w-full rounded-full bg-[#E05A47] px-6 py-3 text-base font-extrabold text-white shadow-md transition hover:bg-[#C94635]"
            @click="submitCheckout"
          >
            Buat Pesanan · {{ formatRupiah(cartTotalPrice) }}
          </button>
        </div>
      </template>

      <!-- ========================================================= -->
      <!-- VIEW 4: PAYMENT (QRIS / QRIS Expired / Bayar di Kasir)    -->
      <!-- ========================================================= -->
      <template v-if="activeView === 'payment' && activeOrder">
        <header class="flex items-center gap-2 border-b border-[#E5E0D5] bg-white px-3 py-3">
          <button
            type="button"
            class="inline-flex min-h-[44px] items-center gap-1 rounded-xl px-2 text-sm font-bold text-[#0369A1] hover:bg-[#E0F2FE]/60"
            @click="activeView = 'menu'"
          >
            <ArrowLeft class="h-5 w-5" />
            <span>Menu</span>
          </button>
          <h1 class="text-lg font-bold text-[#0F172A]">
            {{
              activeOrder.pembayaran.metode === 'MIDTRANS'
                ? 'Pembayaran Midtrans'
                : activeOrder.pembayaran.metode === 'QRIS'
                  ? 'Pembayaran QRIS'
                  : 'Bayar di Kasir'
            }}
          </h1>
        </header>

        <main class="flex-1 space-y-4 px-4 py-5">
          <!-- Midtrans Snap Payment Flow -->
          <template v-if="activeOrder.pembayaran.metode === 'MIDTRANS'">
            <div class="text-center">
              <p class="text-xs font-semibold text-[#475569]">
                {{ activeOrder.meja.nomorMeja }} · #{{ activeOrder.kodePesanan }}
              </p>
              <p class="mt-1 text-[28px] font-extrabold text-[#0369A1] tabular-nums">
                {{ formatRupiah(activeOrder.total) }}
              </p>
            </div>

            <div
              v-if="activeOrder.pembayaran.statusBayar !== 'KEDALUWARSA'"
              class="overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white shadow-sm"
            >
              <div class="flex items-center justify-between bg-[#0B2239] px-4 py-3 text-white">
                <div class="flex items-center gap-2">
                  <span class="flex h-6 w-6 items-center justify-center rounded-md bg-[#0EA5E9] text-xs font-extrabold">
                    M
                  </span>
                  <span class="text-sm font-extrabold">Midtrans Snap</span>
                </div>
                <span class="rounded bg-[#FACC15] px-2 py-0.5 text-[10px] font-extrabold text-[#0F172A]">
                  {{
                    activeOrder.pembayaran.midtransMode === 'SANDBOX_API'
                      ? 'SANDBOX LIVE'
                      : 'SIMULATOR'
                  }}
                </span>
              </div>

              <div class="p-5 text-center">
                <div class="flex items-center justify-between text-xs">
                  <span class="font-semibold text-[#475569]">Batas Waktu</span>
                  <span
                    class="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-1 font-bold text-[#92400E] tabular-nums"
                  >
                    <Clock class="h-3.5 w-3.5" />
                    {{ remainingText }}
                  </span>
                </div>

                <div class="mt-4 rounded-xl bg-[#F8FAFC] p-3.5 text-left text-xs text-[#475569]">
                  <p class="font-bold text-[#0F172A]">Mendukung berbagai metode bayar:</p>
                  <p class="mt-1 leading-relaxed">
                    GoPay / QRIS, ShopeePay, BCA / BNI / BRI Virtual Account, dan Kartu Kredit Sandbox.
                  </p>
                  <p
                    v-if="activeOrder.pembayaran.snapToken"
                    class="mt-2 font-mono text-[11px] text-[#64748B]"
                  >
                    Snap Token: {{ activeOrder.pembayaran.snapToken }}
                  </p>
                </div>

                <p
                  v-if="midtransNotice"
                  class="mt-3 rounded-xl bg-[#FEF3C7] px-3 py-2 text-left text-xs font-semibold text-[#92400E]"
                >
                  {{ midtransNotice }}
                </p>

                <div class="mt-5 space-y-2.5">
                  <button
                    type="button"
                    :disabled="isMidtransLoading"
                    class="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#0284C7] px-5 py-3 text-base font-bold text-white shadow-sm transition hover:bg-[#0369A1] disabled:opacity-70"
                    @click="launchMidtransPayment"
                  >
                    <Loader2 v-if="isMidtransLoading" class="h-4 w-4 animate-spin" />
                    <ShieldCheck v-else class="h-4 w-4" />
                    <span>
                      {{ isMidtransLoading ? 'Menyiapkan Midtrans...' : 'Buka Popup Midtrans Snap' }}
                    </span>
                  </button>
                  <button
                    type="button"
                    class="min-h-[44px] w-full rounded-full border-2 border-[#0284C7] bg-white px-5 py-2.5 text-sm font-bold text-[#0369A1] hover:bg-[#E0F2FE]/50"
                    @click="handleSwitchToCash"
                  >
                    Ubah ke Bayar di Kasir
                  </button>
                </div>
              </div>
            </div>

            <!-- Midtrans Expired / Failed Card -->
            <div
              v-else
              class="rounded-2xl border border-[#E5E0D5] bg-white p-5 text-center shadow-sm"
            >
              <span
                class="inline-block rounded-full bg-[#FEE2E2] px-4 py-1.5 text-sm font-extrabold text-[#991B1B]"
              >
                Transaksi Midtrans Gagal / Kedaluwarsa
              </span>
              <p class="mt-3 text-sm leading-relaxed text-[#475569]">
                Sesi pembayaran untuk <strong>#{{ activeOrder.kodePesanan }}</strong> telah berakhir. Pesananmu tetap tersimpan.
              </p>
              <div class="mt-5 space-y-2.5">
                <button
                  type="button"
                  :disabled="isMidtransLoading"
                  class="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#E05A47] px-5 py-3 text-base font-bold text-white hover:bg-[#C94635]"
                  @click="launchMidtransPayment"
                >
                  <RefreshCw class="h-4 w-4" />
                  <span>Buat Sesi Midtrans Baru</span>
                </button>
                <button
                  type="button"
                  class="min-h-[48px] w-full rounded-full border-2 border-[#0284C7] bg-white px-5 py-3 text-sm font-bold text-[#0369A1] hover:bg-[#E0F2FE]/50"
                  @click="handleSwitchToCash"
                >
                  Ubah ke Bayar di Kasir
                </button>
              </div>
            </div>
          </template>

          <!-- QRIS Payment Flow -->
          <template v-else-if="activeOrder.pembayaran.metode === 'QRIS'">
            <div class="text-center">
              <p class="text-xs font-semibold text-[#475569]">
                {{ activeOrder.meja.nomorMeja }} · #{{ activeOrder.kodePesanan }}
              </p>
              <p class="mt-1 text-[28px] font-extrabold text-[#0369A1] tabular-nums">
                {{ formatRupiah(activeOrder.total) }}
              </p>
            </div>

            <!-- QRIS Active Card -->
            <div
              v-if="activeOrder.pembayaran.statusBayar !== 'KEDALUWARSA'"
              class="rounded-2xl border border-[#E5E0D5] bg-white p-5 text-center shadow-sm"
            >
              <div class="flex items-center justify-between">
                <span class="text-sm font-bold text-[#0F172A]">QRIS Dinamis</span>
                <span
                  class="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-1 text-xs font-bold text-[#92400E] tabular-nums"
                >
                  <Clock class="h-3.5 w-3.5" />
                  Berlaku {{ remainingText }}
                </span>
              </div>

              <div class="mt-4 flex justify-center">
                <QrCodeCanvas
                  :value="activeOrder.pembayaran.qrisPayload || activeOrder.kodePesanan"
                  :size="190"
                />
              </div>

              <p class="mt-4 text-sm leading-relaxed text-[#475569]">
                Scan pakai m-Banking, GoPay, OVO, DANA, atau ShopeePay. Status pembayaran otomatis terkonfirmasi.
              </p>

              <div class="mt-5 space-y-2.5">
                <button
                  type="button"
                  class="min-h-[48px] w-full rounded-full bg-[#0284C7] px-5 py-3 text-base font-bold text-white shadow-sm transition hover:bg-[#0369A1]"
                  @click="simulateQrisPaid"
                >
                  Simulasi QRIS Terbayar (Demo)
                </button>
                <button
                  type="button"
                  class="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border-2 border-[#0284C7] bg-white px-5 py-2.5 text-sm font-bold text-[#0369A1] hover:bg-[#E0F2FE]/50"
                  @click="simulateQrisExpired"
                >
                  <Clock class="h-4 w-4" />
                  <span>Simulasi QRIS Kedaluwarsa</span>
                </button>
              </div>
            </div>

            <!-- QRIS Expired Card -->
            <div
              v-else
              class="rounded-2xl border border-[#E5E0D5] bg-white p-5 text-center shadow-sm"
            >
              <div class="relative mx-auto inline-flex items-center justify-center">
                <QrCodeCanvas
                  :value="activeOrder.pembayaran.qrisPayload || activeOrder.kodePesanan"
                  :size="170"
                  dimmed
                />
                <span
                  class="absolute rounded-full bg-[#FEE2E2] px-4 py-1.5 text-sm font-extrabold text-[#991B1B] shadow-md"
                >
                  QRIS Kedaluwarsa
                </span>
              </div>

              <p class="mt-4 text-base leading-relaxed text-[#0F172A]">
                Waktu pembayaran 10 menit telah habis. Pesanan <strong>#{{ activeOrder.kodePesanan }}</strong> tetap tersimpan.
              </p>

              <div class="mt-5 space-y-2.5">
                <button
                  type="button"
                  class="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#E05A47] px-5 py-3 text-base font-bold text-white hover:bg-[#C94635]"
                  @click="handleRegenerateQris"
                >
                  <RefreshCw class="h-4 w-4" />
                  <span>Buat Kode QR Baru</span>
                </button>
                <button
                  type="button"
                  class="min-h-[48px] w-full rounded-full border-2 border-[#0284C7] bg-white px-5 py-3 text-sm font-bold text-[#0369A1] hover:bg-[#E0F2FE]/50"
                  @click="handleSwitchToCash"
                >
                  Ubah ke Bayar di Kasir
                </button>
              </div>
            </div>
          </template>

          <!-- Bayar di Kasir (Pay-First Ticket Card) -->
          <template v-else>
            <div class="overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white shadow-sm">
              <div class="h-2 w-full bg-[#0284C7]" />
              <div class="p-5 text-center">
                <p class="text-xs font-bold tracking-widest text-[#475569] uppercase">
                  Kode Pesanan Anda
                </p>
                <div
                  class="mt-3 rounded-2xl border-2 border-dashed border-[#0284C7]/40 bg-[#F7F4ED] px-4 py-5"
                >
                  <p class="text-[44px] font-extrabold leading-none tracking-wider text-[#0F172A] tabular-nums">
                    {{ activeOrder.kodePesanan }}
                  </p>
                </div>

                <div class="mt-4 flex items-center justify-between border-b border-[#E5E0D5] pb-4">
                  <div class="text-left">
                    <p class="text-xs text-[#475569]">{{ activeOrder.meja.nomorMeja }}</p>
                    <p class="text-xl font-extrabold text-[#0369A1] tabular-nums">
                      {{ formatRupiah(activeOrder.total) }}
                    </p>
                  </div>
                  <StatusBadge status="Bayar di Kasir" />
                </div>

                <div
                  class="mt-4 rounded-xl bg-[#FEF3C7] p-3.5 text-left text-sm leading-relaxed text-[#92400E]"
                >
                  <p class="font-bold">Bayar Dulu Sebelum Dimasak</p>
                  <p class="mt-1">
                    Tunjukkan kode <strong>{{ activeOrder.kodePesanan }}</strong> ke kasir untuk membayar tunai.
                    Pesanan langsung dimasak setelah kasir konfirmasi lunas.
                  </p>
                </div>

                <button
                  type="button"
                  class="mt-5 min-h-[48px] w-full rounded-full bg-[#0284C7] px-5 py-3 text-base font-bold text-white hover:bg-[#0369A1]"
                  @click="activeView = 'status'"
                >
                  Lihat Status Pesanan
                </button>
              </div>
            </div>
          </template>
        </main>
      </template>

      <!-- ========================================================= -->
      <!-- VIEW 5: LIVE ORDER STATUS & DIGITAL RECEIPT               -->
      <!-- ========================================================= -->
      <template v-if="activeView === 'status' && activeOrder">
        <header class="bg-[#0284C7] px-4 py-4 text-white">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-lg font-extrabold">Status Pesanan</h1>
              <p class="text-xs text-[#E0F2FE]">
                {{ activeOrder.meja.nomorMeja }} · #{{ activeOrder.kodePesanan }}
              </p>
            </div>
            <StatusBadge
              :status="
                activeOrder.pembayaran.statusBayar === 'LUNAS'
                  ? activeOrder.pembayaran.metode === 'MIDTRANS'
                    ? 'Lunas Midtrans'
                    : activeOrder.pembayaran.metode === 'QRIS'
                      ? 'Lunas QRIS'
                      : 'Selesai'
                  : activeOrder.pembayaran.metode === 'MIDTRANS'
                    ? 'Menunggu Midtrans'
                    : 'Bayar di Kasir'
              "
            />
          </div>

          <!-- Switch between multiple orders at this table -->
          <div v-if="tableOrders.length > 1" class="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
            <button
              v-for="ord in tableOrders"
              :key="ord.idPesanan"
              type="button"
              class="rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap transition"
              :class="
                ord.idPesanan === activeOrder.idPesanan
                  ? 'bg-[#FACC15] text-[#0F172A]'
                  : 'bg-white/15 text-white hover:bg-white/25'
              "
              @click="activeOrderId = ord.idPesanan"
            >
              #{{ ord.kodePesanan }}
            </button>
          </div>
        </header>

        <main class="flex-1 space-y-4 px-4 py-4 pb-24">
          <!-- 4-Step Visual Progress Tracker -->
          <section class="rounded-2xl border border-[#E5E0D5] bg-white p-4 shadow-sm">
            <h2 class="text-sm font-bold text-[#0F172A]">Progres Pesanan</h2>
            <ol class="mt-4 space-y-4">
              <li
                v-for="(step, idx) in progressSteps"
                :key="step.label"
                class="relative flex items-start gap-3"
              >
                <span
                  v-if="idx < progressSteps.length - 1"
                  class="absolute top-7 left-3.5 h-7 w-0.5"
                  :class="step.state === 'done' ? 'bg-[#0284C7]' : 'bg-[#E5E0D5]'"
                />
                <span
                  class="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                  :class="
                    step.state === 'done'
                      ? 'bg-[#0284C7] text-white'
                      : step.state === 'active'
                        ? 'animate-pulse bg-[#E05A47] text-white ring-4 ring-[#E05A47]/25'
                        : 'border-2 border-[#CBD5E1] bg-white text-[#94A3B8]'
                  "
                >
                  <CheckCircle2 v-if="step.state === 'done'" class="h-4 w-4" />
                  <span v-else>{{ idx + 1 }}</span>
                </span>
                <div>
                  <p
                    class="text-sm font-bold"
                    :class="step.state === 'pending' ? 'text-[#94A3B8]' : 'text-[#0F172A]'"
                  >
                    {{ step.label }}
                  </p>
                  <p class="text-xs text-[#475569]">{{ step.desc }}</p>
                </div>
              </li>
            </ol>
          </section>

          <!-- Digital Receipt Card -->
          <section class="rounded-2xl border border-[#E5E0D5] bg-white p-4 shadow-sm">
            <div class="flex items-center justify-between border-b border-dashed border-[#E5E0D5] pb-3">
              <div>
                <h2 class="text-sm font-bold text-[#0F172A]">Struk Digital</h2>
                <p class="text-xs text-[#475569]">{{ activeOrder.waktuPesan }}</p>
              </div>
              <span class="rounded-lg bg-[#E0F2FE] px-2.5 py-1 text-xs font-extrabold text-[#0369A1]">
                #{{ activeOrder.kodePesanan }}
              </span>
            </div>

            <div class="mt-3 space-y-2.5">
              <div
                v-for="(d, i) in activeOrder.daftarItem"
                :key="i"
                class="flex items-start justify-between gap-2 text-sm"
              >
                <div>
                  <p class="font-semibold text-[#0F172A]">{{ d.jumlah }}× {{ d.menu.nama }}</p>
                  <p v-if="d.catatan" class="text-xs text-[#92400E]">Catatan: {{ d.catatan }}</p>
                </div>
                <span class="font-bold text-[#0F172A] tabular-nums">
                  {{ formatRupiah(d.subtotal) }}
                </span>
              </div>
            </div>

            <div class="mt-4 flex items-center justify-between border-t border-dashed border-[#E5E0D5] pt-3">
              <span class="text-sm font-semibold text-[#475569]">
                Total ({{
                  activeOrder.pembayaran.metode === 'MIDTRANS' && activeOrder.pembayaran.midtransChannel
                    ? `Midtrans · ${activeOrder.pembayaran.midtransChannel}`
                    : activeOrder.pembayaran.metode
                }})
              </span>
              <span class="text-lg font-extrabold text-[#0369A1] tabular-nums">
                {{ formatRupiah(activeOrder.total) }}
              </span>
            </div>
          </section>
        </main>

        <div class="sticky right-0 bottom-0 left-0 border-t border-[#E5E0D5] bg-white p-4">
          <button
            type="button"
            class="min-h-[48px] w-full rounded-full bg-[#E05A47] px-6 py-3 text-base font-extrabold text-white shadow-md transition hover:bg-[#C94635]"
            @click="activeView = 'menu'"
          >
            Pesan Menu Lain
          </button>
        </div>
      </template>
      <!-- Midtrans Snap Local Sandbox Simulator Modal -->
      <MidtransSnapModal
        v-if="activeOrder && activeOrder.pembayaran.metode === 'MIDTRANS'"
        :open="showMidtransModal"
        :order="activeOrder"
        :snap-token="activeOrder.pembayaran.snapToken || activeOrder.kodePesanan"
        :remaining-text="remainingText"
        @close="showMidtransModal = false"
        @success="handleMidtransSimSuccess"
        @pending="handleMidtransSimPending"
        @expire="handleMidtransSimExpire"
      />
    </div>
  </div>
</template>
