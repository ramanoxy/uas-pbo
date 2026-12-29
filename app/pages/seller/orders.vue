<script setup lang="ts">
import { Clock, Lock, RefreshCw, StickyNote } from 'lucide-vue-next'
import type { PesananDTO, StatusPesanan } from '~/models'
import { formatRupiah } from '~/utils/format'

type OrderFilterTab = 'SEMUA' | 'BARU_LUNAS' | 'MENUNGGU_PEMBAYARAN' | 'DIMASAK' | 'SIAP_DIANTAR' | 'SELESAI'

const { orders, confirmPayment, updateOrderStatus } = useWarungStore()
const activeTab = ref<OrderFilterTab>('SEMUA')

const counts = computed(() => {
  const all = orders.value.filter((o) => o.status !== 'DIBATALKAN')
  return {
    SEMUA: all.filter((o) => o.status !== 'SELESAI').length,
    BARU_LUNAS: all.filter((o) => o.status === 'BARU_LUNAS').length,
    MENUNGGU_PEMBAYARAN: all.filter((o) => o.status === 'MENUNGGU_PEMBAYARAN').length,
    DIMASAK: all.filter((o) => o.status === 'DIMASAK').length,
    SIAP_DIANTAR: all.filter((o) => o.status === 'SIAP_DIANTAR').length,
    SELESAI: all.filter((o) => o.status === 'SELESAI').length,
  }
})

const tabs: Array<{ id: OrderFilterTab; label: string }> = [
  { id: 'SEMUA', label: 'Semua Aktif' },
  { id: 'BARU_LUNAS', label: 'Baru (Lunas)' },
  { id: 'MENUNGGU_PEMBAYARAN', label: 'Belum Bayar' },
  { id: 'DIMASAK', label: 'Dimasak' },
  { id: 'SIAP_DIANTAR', label: 'Siap Antar' },
  { id: 'SELESAI', label: 'Selesai' },
]

const filteredOrders = computed(() => {
  return orders.value.filter((o) => {
    if (o.status === 'DIBATALKAN') return false
    if (activeTab.value === 'SEMUA') return o.status !== 'SELESAI'
    return o.status === activeTab.value
  })
})

function cardBorderClass(order: PesananDTO) {
  if (order.status === 'MENUNGGU_PEMBAYARAN') return 'border-[#E05A47]/70 ring-1 ring-[#E05A47]/20'
  if (order.status === 'BARU_LUNAS') return 'border-[#0284C7] ring-1 ring-[#0284C7]/20'
  return 'border-[#E5E0D5]'
}

function getNotes(order: PesananDTO): string[] {
  return order.daftarItem
    .filter((i) => i.catatan.trim().length > 0)
    .map((i) => `${i.menu.nama}: ${i.catatan}`)
}

function handleNextStage(order: PesananDTO, next: StatusPesanan) {
  updateOrderStatus(order.idPesanan, next)
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[#F7F4ED] lg:flex-row">
    <SellerSidebar />

    <main class="flex-1 p-4 sm:p-6">
      <!-- Top Header -->
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-extrabold tracking-tight text-[#0F172A]">Orderan Masuk</h1>
          <p class="mt-0.5 text-sm text-[#475569]">
            1 kartu = 1 Pesanan · Pesanan Bayar di Kasir wajib lunas sebelum masuk dapur
          </p>
        </div>
        <span
          class="inline-flex items-center gap-2 rounded-full border border-[#0284C7]/25 bg-[#E0F2FE] px-3.5 py-1.5 text-xs font-bold text-[#0369A1]"
        >
          <span class="relative flex h-2 w-2">
            <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#0284C7] opacity-75" />
            <span class="relative inline-flex h-2 w-2 rounded-full bg-[#0284C7]" />
          </span>
          Sinkron Real-Time Aktif
        </span>
      </div>

      <!-- 4 Summary Stat Chips -->
      <div class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div class="rounded-2xl border border-[#0284C7]/20 bg-[#E0F2FE]/70 px-4 py-3">
          <p class="text-xs font-semibold text-[#0369A1]">Baru (Lunas)</p>
          <p class="mt-1 text-2xl font-extrabold text-[#0369A1] tabular-nums">{{ counts.BARU_LUNAS }}</p>
        </div>
        <div class="rounded-2xl border border-[#F59E0B]/30 bg-[#FEF3C7]/80 px-4 py-3">
          <p class="text-xs font-semibold text-[#92400E]">Belum Bayar Kasir</p>
          <p class="mt-1 text-2xl font-extrabold text-[#92400E] tabular-nums">
            {{ counts.MENUNGGU_PEMBAYARAN }}
          </p>
        </div>
        <div class="rounded-2xl border border-[#E5E0D5] bg-white px-4 py-3">
          <p class="text-xs font-semibold text-[#475569]">Sedang Dimasak</p>
          <p class="mt-1 text-2xl font-extrabold text-[#0F172A] tabular-nums">{{ counts.DIMASAK }}</p>
        </div>
        <div class="rounded-2xl border border-[#16A34A]/25 bg-[#DCFCE7]/80 px-4 py-3">
          <p class="text-xs font-semibold text-[#166534]">Siap Diantar</p>
          <p class="mt-1 text-2xl font-extrabold text-[#166534] tabular-nums">
            {{ counts.SIAP_DIANTAR }}
          </p>
        </div>
      </div>

      <!-- 6 Filter Tabs -->
      <div class="mt-5 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          class="inline-flex min-h-[38px] shrink-0 items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold transition"
          :class="
            activeTab === tab.id
              ? 'border-[#0284C7] bg-[#0284C7] text-white shadow-sm'
              : 'border-[#E5E0D5] bg-white text-[#475569] hover:border-[#0284C7]/50 hover:text-[#0369A1]'
          "
          @click="activeTab = tab.id"
        >
          <span>{{ tab.label }}</span>
          <span
            class="rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums"
            :class="
              activeTab === tab.id
                ? 'bg-white/20 text-white'
                : 'bg-[#F7F4ED] text-[#475569]'
            "
          >
            {{ counts[tab.id] }}
          </span>
        </button>
      </div>

      <!-- 3-Column Order Cards Grid -->
      <div
        v-if="filteredOrders.length > 0"
        :key="activeTab"
        class="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3"
      >
        <article
          v-for="(order, idx) in filteredOrders"
          :key="order.idPesanan"
          class="animate-card-enter flex flex-col justify-between rounded-2xl border-2 bg-white p-4 shadow-sm transition-shadow duration-200 hover:shadow-md"
          :style="{ animationDelay: `${idx * 45}ms` }"
          :class="cardBorderClass(order)"
        >
          <div>
            <!-- Card Top: Table Badge + Order Code + Time + Payment Badge -->
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="flex items-center gap-2">
                  <span
                    class="rounded-lg bg-[#E0F2FE] px-2.5 py-1 text-sm font-extrabold text-[#0369A1]"
                  >
                    {{ order.meja.nomorMeja }}
                  </span>
                  <span class="text-sm font-bold text-[#0F172A] tabular-nums">
                    #{{ order.kodePesanan }}
                  </span>
                </div>
                <p class="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[#475569]">
                  <Clock class="h-3.5 w-3.5" />
                  {{ order.waktuPesan }}
                </p>
              </div>

              <StatusBadge
                :status="
                  order.status === 'MENUNGGU_PEMBAYARAN'
                    ? order.pembayaran.metode === 'MIDTRANS'
                      ? 'Menunggu Midtrans'
                      : 'Bayar di Kasir'
                    : order.status === 'BARU_LUNAS'
                      ? order.pembayaran.metode === 'MIDTRANS'
                        ? 'Lunas Midtrans'
                        : 'Lunas QRIS'
                      : order.status === 'DIMASAK'
                        ? 'Dimasak'
                        : order.status === 'SIAP_DIANTAR'
                          ? 'Siap Diantar'
                          : 'Selesai'
                "
              />
            </div>

            <!-- Itemized List -->
            <ul class="mt-3.5 space-y-1.5 border-t border-[#E5E0D5] pt-3 text-sm">
              <li
                v-for="(item, idx) in order.daftarItem"
                :key="idx"
                class="flex items-start justify-between gap-2"
              >
                <span class="font-semibold text-[#0F172A]">
                  {{ item.jumlah }}× {{ item.menu.nama }}
                </span>
                <span class="shrink-0 font-medium text-[#475569] tabular-nums">
                  {{ formatRupiah(item.subtotal) }}
                </span>
              </li>
            </ul>

            <!-- Customer Notes Box -->
            <div
              v-if="getNotes(order).length > 0"
              class="mt-3 rounded-xl bg-[#FEF3C7] px-3 py-2 text-xs text-[#92400E]"
            >
              <p class="inline-flex items-center gap-1 font-bold">
                <StickyNote class="h-3.5 w-3.5" />
                Catatan Pembeli:
              </p>
              <p v-for="(note, nIdx) in getNotes(order)" :key="nIdx" class="mt-0.5 leading-snug">
                {{ note }}
              </p>
            </div>
          </div>

          <!-- Footer: Total + Pay-First / Kitchen Actions -->
          <div class="mt-4 border-t border-dashed border-[#E5E0D5] pt-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-semibold text-[#475569]">Total Tagihan</span>
              <span class="text-lg font-extrabold text-[#0369A1] tabular-nums">
                {{ formatRupiah(order.total) }}
              </span>
            </div>

            <!-- Stage: Belum Bayar (Pay-First Rule Enforced!) -->
            <div v-if="order.status === 'MENUNGGU_PEMBAYARAN'" class="mt-3 space-y-2">
              <div class="flex gap-2">
                <button
                  type="button"
                  class="min-h-[40px] flex-1 rounded-xl bg-[#E05A47] px-3 py-2 text-sm font-bold text-white transition hover:bg-[#C94635]"
                  @click="confirmPayment(order.idPesanan)"
                >
                  Konfirmasi Lunas
                </button>
                <button
                  type="button"
                  class="min-h-[40px] rounded-xl bg-[#FEE2E2] px-3 py-2 text-sm font-bold text-[#991B1B] transition hover:bg-[#FECACA]"
                  @click="handleNextStage(order, 'DIBATALKAN')"
                >
                  Batalkan
                </button>
              </div>
              <button
                type="button"
                disabled
                class="flex min-h-[40px] w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-xl bg-[#E2E8F0] px-3 py-2 text-sm font-semibold text-[#475569]"
              >
                <Lock class="h-4 w-4" />
                <span>Terima &amp; Masak</span>
              </button>
              <p class="text-center text-[11px] font-medium text-[#475569]">
                Terkunci · Wajib Konfirmasi Lunas dahulu
              </p>
            </div>

            <!-- Stage: Baru (Lunas) -->
            <button
              v-else-if="order.status === 'BARU_LUNAS'"
              type="button"
              class="mt-3 min-h-[42px] w-full rounded-xl bg-[#0284C7] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0369A1]"
              @click="handleNextStage(order, 'DIMASAK')"
            >
              Terima &amp; Masak
            </button>

            <!-- Stage: Dimasak -->
            <button
              v-else-if="order.status === 'DIMASAK'"
              type="button"
              class="mt-3 min-h-[42px] w-full rounded-xl bg-[#E05A47] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#C94635]"
              @click="handleNextStage(order, 'SIAP_DIANTAR')"
            >
              Siap Antar
            </button>

            <!-- Stage: Siap Diantar -->
            <button
              v-else-if="order.status === 'SIAP_DIANTAR'"
              type="button"
              class="mt-3 min-h-[42px] w-full rounded-xl bg-[#166534] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#14532D]"
              @click="handleNextStage(order, 'SELESAI')"
            >
              Tandai Selesai
            </button>

            <!-- Stage: Selesai -->
            <p
              v-else
              class="mt-3 rounded-xl bg-[#DCFCE7] py-2 text-center text-xs font-bold text-[#166534]"
            >
              Pesanan telah diantar &amp; selesai
            </p>
          </div>
        </article>
      </div>

      <div
        v-else
        class="mt-8 rounded-2xl border border-dashed border-[#E5E0D5] bg-white p-10 text-center"
      >
        <p class="text-base font-bold text-[#0F172A]">Belum ada pesanan di kategori ini</p>
        <p class="mt-1 text-sm text-[#475569]">
          Pesanan baru dari pengunjung di gazebo/meja akan otomatis muncul di sini.
        </p>
      </div>
    </main>
  </div>
</template>
