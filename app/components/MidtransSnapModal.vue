<script setup lang="ts">
import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  Loader2,
  QrCode,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-vue-next'
import type { PesananDTO } from '~/models'
import { formatRupiah } from '~/utils/format'

type ChannelId = 'gopay_qris' | 'va_bca' | 'va_bni' | 'va_bri' | 'ewallet' | 'credit_card'

interface ChannelOption {
  id: ChannelId
  group: string
  name: string
  subtitle: string
  badge?: string
  icon: 'qris' | 'bank' | 'wallet' | 'card'
}

const props = defineProps<{
  open: boolean
  order: PesananDTO
  snapToken: string
  remainingText: string
}>()

const emit = defineEmits<{
  close: []
  success: [channelLabel: string]
  pending: []
  expire: []
}>()

const channels: ChannelOption[] = [
  {
    id: 'gopay_qris',
    group: 'E-Wallet & QRIS',
    name: 'GoPay / QRIS',
    subtitle: 'Scan QR dengan GoPay, OVO, DANA, atau m-Banking',
    badge: 'Populer',
    icon: 'qris',
  },
  {
    id: 'ewallet',
    group: 'E-Wallet & QRIS',
    name: 'ShopeePay / DANA',
    subtitle: 'Bayar instan langsung dari saldo e-Wallet',
    icon: 'wallet',
  },
  {
    id: 'va_bca',
    group: 'Virtual Account (Transfer Bank)',
    name: 'BCA Virtual Account',
    subtitle: 'Verifikasi otomatis via m-BCA / KlikBCA',
    icon: 'bank',
  },
  {
    id: 'va_bni',
    group: 'Virtual Account (Transfer Bank)',
    name: 'BNI Virtual Account',
    subtitle: 'Verifikasi otomatis via BNI Mobile Banking',
    icon: 'bank',
  },
  {
    id: 'va_bri',
    group: 'Virtual Account (Transfer Bank)',
    name: 'BRI Virtual Account (BRIVA)',
    subtitle: 'Verifikasi otomatis via BRImo',
    icon: 'bank',
  },
  {
    id: 'credit_card',
    group: 'Kartu Kredit / Debit',
    name: 'Visa / Mastercard / JCB',
    subtitle: 'Gunakan kartu test Sandbox (4811-1111-1111-1114)',
    icon: 'card',
  },
]

const selectedChannel = ref<ChannelOption | null>(null)
const isProcessing = ref(false)
const isSuccessState = ref(false)
const copiedVa = ref(false)
const showOrderDetails = ref(false)

// Reset state each time modal opens
watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      selectedChannel.value = null
      isProcessing.value = false
      isSuccessState.value = false
      copiedVa.value = false
      showOrderDetails.value = false
    }
  }
)

const generatedVaNumber = computed(() => {
  const numPart = props.order.kodePesanan.replace(/\D/g, '').padStart(6, '0')
  if (selectedChannel.value?.id === 'va_bca') return `70012${numPart}8821`
  if (selectedChannel.value?.id === 'va_bni') return `98801${numPart}4410`
  return `88810${numPart}9032`
})

const qrisSimPayload = computed(() => {
  return `MIDTRANS-SANDBOX|${props.snapToken}|${props.order.kodePesanan}|${props.order.total}`
})

async function copyVaNumber() {
  if (!import.meta.client) return
  try {
    await navigator.clipboard.writeText(generatedVaNumber.value)
    copiedVa.value = true
    setTimeout(() => {
      copiedVa.value = false
    }, 1800)
  } catch {
    copiedVa.value = false
  }
}

function simulatePayNow() {
  if (!selectedChannel.value || isProcessing.value) return
  isProcessing.value = true
  const label = selectedChannel.value.name
  setTimeout(() => {
    isProcessing.value = false
    isSuccessState.value = true
    setTimeout(() => {
      emit('success', label)
    }, 950)
  }, 850)
}

function simulateExpire() {
  if (isProcessing.value) return
  emit('expire')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-end justify-center bg-[#0F172A]/65 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Midtrans Snap Simulator"
      >
        <div
          class="flex max-h-[92vh] w-full max-w-[410px] flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-2xl"
        >
          <!-- Midtrans Brand Header -->
          <div class="bg-[#0B2239] px-4 pt-3.5 pb-4 text-white">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <div class="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0EA5E9] font-extrabold text-white">
                  M
                </div>
                <div>
                  <div class="flex items-center gap-1.5">
                    <span class="text-sm font-extrabold tracking-tight">Midtrans Snap</span>
                    <span class="rounded bg-[#FACC15] px-1.5 py-0.5 text-[10px] font-extrabold text-[#0F172A]">
                      SANDBOX
                    </span>
                  </div>
                  <p class="text-[11px] text-[#94A3B8]">Janti Park — Warung Kuliner</p>
                </div>
              </div>

              <button
                type="button"
                class="flex h-8 w-8 items-center justify-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white"
                aria-label="Tutup Midtrans Snap"
                @click="emit('close')"
              >
                <X class="h-4 w-4" />
              </button>
            </div>

            <!-- Amount Summary Bar -->
            <div class="mt-3.5 rounded-xl bg-white/10 px-3.5 py-2.5">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-[11px] text-[#CBD5E1]">Total Pembayaran</p>
                  <p class="text-xl font-extrabold tracking-tight text-white tabular-nums">
                    {{ formatRupiah(order.total) }}
                  </p>
                </div>
                <div class="text-right">
                  <span
                    class="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7]/15 px-2 py-0.5 text-[11px] font-bold text-[#FDE68A] tabular-nums"
                  >
                    <Clock class="h-3 w-3" />
                    {{ remainingText }}
                  </span>
                  <button
                    type="button"
                    class="mt-1 block text-[11px] font-semibold text-[#7DD3FC] underline underline-offset-2"
                    @click="showOrderDetails = !showOrderDetails"
                  >
                    {{ showOrderDetails ? 'Tutup rincian' : `Rincian #${order.kodePesanan}` }}
                  </button>
                </div>
              </div>

              <div
                v-if="showOrderDetails"
                class="mt-2.5 space-y-1 border-t border-white/15 pt-2 text-xs text-[#E2E8F0]"
              >
                <p class="font-semibold text-[#7DD3FC]">
                  {{ order.meja.nomorMeja }} · Token: {{ snapToken.slice(0, 18) }}...
                </p>
                <div
                  v-for="(item, idx) in order.daftarItem"
                  :key="idx"
                  class="flex justify-between gap-2"
                >
                  <span>{{ item.jumlah }}× {{ item.menu.nama }}</span>
                  <span class="tabular-nums">{{ formatRupiah(item.subtotal) }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Modal Body -->
          <div class="flex-1 overflow-y-auto bg-[#F8FAFC] p-4">
            <!-- Success Screen -->
            <div v-if="isSuccessState" class="py-10 text-center">
              <div
                class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#DCFCE7] text-[#166534]"
              >
                <CheckCircle2 class="h-10 w-10" />
              </div>
              <h3 class="mt-4 text-lg font-extrabold text-[#0F172A]">Pembayaran Berhasil!</h3>
              <p class="mt-1 text-sm text-[#475569]">
                Transaksi <strong>#{{ order.kodePesanan }}</strong> telah diverifikasi lunas oleh Midtrans Sandbox.
              </p>
              <p class="mt-3 text-xs font-semibold text-[#0284C7]">
                Mengalihkan ke status pesanan...
              </p>
            </div>

            <!-- Channel List Screen -->
            <div v-else-if="!selectedChannel" class="space-y-2.5">
              <p class="text-xs font-bold tracking-wider text-[#475569] uppercase">
                Pilih Metode Pembayaran
              </p>

              <button
                v-for="ch in channels"
                :key="ch.id"
                type="button"
                class="flex w-full items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3.5 text-left shadow-xs transition hover:border-[#0284C7] hover:bg-[#F0F9FF]"
                @click="selectedChannel = ch"
              >
                <div class="flex items-center gap-3">
                  <div
                    class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0369A1]"
                  >
                    <QrCode v-if="ch.icon === 'qris'" class="h-5 w-5" />
                    <Smartphone v-else-if="ch.icon === 'wallet'" class="h-5 w-5" />
                    <Building2 v-else-if="ch.icon === 'bank'" class="h-5 w-5" />
                    <CreditCard v-else class="h-5 w-5" />
                  </div>
                  <div>
                    <div class="flex items-center gap-1.5">
                      <span class="text-sm font-bold text-[#0F172A]">{{ ch.name }}</span>
                      <span
                        v-if="ch.badge"
                        class="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-bold text-[#166534]"
                      >
                        {{ ch.badge }}
                      </span>
                    </div>
                    <p class="mt-0.5 text-xs text-[#64748B]">{{ ch.subtitle }}</p>
                  </div>
                </div>
                <ChevronRight class="h-4 w-4 shrink-0 text-[#94A3B8]" />
              </button>
            </div>

            <!-- Selected Channel Payment Detail -->
            <div v-else class="space-y-4">
              <button
                type="button"
                class="inline-flex items-center gap-1 text-xs font-bold text-[#0369A1] hover:underline"
                @click="selectedChannel = null"
              >
                <ArrowLeft class="h-3.5 w-3.5" />
                <span>Ganti metode pembayaran</span>
              </button>

              <div class="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
                <div class="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
                  <div>
                    <p class="text-sm font-extrabold text-[#0F172A]">{{ selectedChannel.name }}</p>
                    <p class="text-xs text-[#64748B]">Simulasi Gateway Midtrans Sandbox</p>
                  </div>
                  <span class="rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-[11px] font-bold text-[#0369A1]">
                    Auto-Verify
                  </span>
                </div>

                <!-- QRIS / GoPay Preview -->
                <div v-if="selectedChannel.id === 'gopay_qris'" class="mt-4 text-center">
                  <div class="inline-block rounded-2xl border border-[#E2E8F0] bg-white p-3">
                    <QrCodeCanvas :value="qrisSimPayload" :size="164" />
                  </div>
                  <p class="mt-2.5 text-xs text-[#475569]">
                    Klik tombol <strong>Simulasikan Bayar Sukses</strong> di bawah untuk menyelesaikan pembayaran Sandbox.
                  </p>
                </div>

                <!-- Virtual Account Preview -->
                <div
                  v-else-if="
                    selectedChannel.id === 'va_bca' ||
                    selectedChannel.id === 'va_bni' ||
                    selectedChannel.id === 'va_bri'
                  "
                  class="mt-4 space-y-3"
                >
                  <div class="rounded-xl bg-[#F8FAFC] p-3">
                    <p class="text-[11px] font-semibold text-[#64748B]">Nomor Virtual Account</p>
                    <div class="mt-1 flex items-center justify-between gap-2">
                      <span class="font-mono text-base font-extrabold tracking-wider text-[#0F172A]">
                        {{ generatedVaNumber }}
                      </span>
                      <button
                        type="button"
                        class="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs font-bold text-[#0369A1] hover:bg-[#F0F9FF]"
                        @click="copyVaNumber"
                      >
                        <Check v-if="copiedVa" class="h-3.5 w-3.5 text-[#166534]" />
                        <Copy v-else class="h-3.5 w-3.5" />
                        <span>{{ copiedVa ? 'Tersalin' : 'Salin' }}</span>
                      </button>
                    </div>
                  </div>
                  <p class="text-xs leading-relaxed text-[#475569]">
                    Di mode simulasi ini, kamu tidak perlu transfer sungguhan. Tekan tombol konfirmasi untuk mensimulasikan webhook <code>settlement</code> dari Midtrans.
                  </p>
                </div>

                <!-- E-Wallet Preview -->
                <div v-else-if="selectedChannel.id === 'ewallet'" class="mt-4 space-y-2 text-center">
                  <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0369A1]">
                    <Smartphone class="h-6 w-6" />
                  </div>
                  <p class="text-sm font-bold text-[#0F172A]">Otorisasi E-Wallet Sandbox</p>
                  <p class="text-xs text-[#475569]">
                    Saldo e-Wallet sandbox akan otomatis terpotong sebesar <strong>{{ formatRupiah(order.total) }}</strong>.
                  </p>
                </div>

                <!-- Credit Card Sandbox Preview -->
                <div v-else class="mt-4 space-y-2.5">
                  <div class="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-xs">
                    <p class="font-bold text-[#0F172A]">Kartu Test Midtrans Sandbox</p>
                    <p class="mt-1 font-mono text-sm font-extrabold text-[#0369A1]">
                      4811 1111 1111 1114
                    </p>
                    <div class="mt-1.5 flex gap-4 text-[#64748B]">
                      <span>Exp: <strong>12/28</strong></span>
                      <span>CVV: <strong>123</strong></span>
                      <span>3DS: <strong>Auto-Approve</strong></span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Simulation Actions -->
              <div class="space-y-2">
                <button
                  type="button"
                  :disabled="isProcessing"
                  class="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#0284C7] px-4 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#0369A1] disabled:opacity-70"
                  @click="simulatePayNow"
                >
                  <Loader2 v-if="isProcessing" class="h-4 w-4 animate-spin" />
                  <span>
                    {{ isProcessing ? 'Memverifikasi dengan Midtrans...' : `Simulasikan Bayar Sukses · ${formatRupiah(order.total)}` }}
                  </span>
                </button>

                <div class="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    :disabled="isProcessing"
                    class="min-h-[38px] rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-bold text-[#475569] hover:bg-[#F1F5F9]"
                    @click="emit('pending')"
                  >
                    Tunda (Pending)
                  </button>
                  <button
                    type="button"
                    :disabled="isProcessing"
                    class="min-h-[38px] rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-bold text-[#991B1B] hover:bg-[#FEE2E2]"
                    @click="simulateExpire"
                  >
                    Simulasi Gagal / Expired
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer Security Note -->
          <div class="flex items-center justify-center gap-1.5 border-t border-[#E2E8F0] bg-white px-4 py-2.5 text-[11px] font-medium text-[#64748B]">
            <ShieldCheck class="h-3.5 w-3.5 text-[#166534]" />
            <span>Secured by Midtrans Sandbox · Mode Simulasi Pembayaran</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
