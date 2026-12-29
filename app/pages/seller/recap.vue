<script setup lang="ts">
import { Calendar, Download } from 'lucide-vue-next'
import type { MetodePembayaran } from '~/models'
import { formatRupiah } from '~/utils/format'

const { orders } = useWarungStore()
const methodFilter = ref<'SEMUA' | MetodePembayaran>('SEMUA')

const validOrders = computed(() => orders.value.filter((o) => o.status !== 'DIBATALKAN'))
const paidOrders = computed(() =>
  validOrders.value.filter((o) => o.pembayaran.statusBayar === 'LUNAS')
)

const totalRevenue = computed(() => paidOrders.value.reduce((s, o) => s + o.total, 0))
const cashOrders = computed(() =>
  paidOrders.value.filter((o) => o.pembayaran.metode === 'KASIR')
)
const qrisOrders = computed(() =>
  paidOrders.value.filter(
    (o) => o.pembayaran.metode === 'QRIS' || o.pembayaran.metode === 'MIDTRANS'
  )
)

const cashRevenue = computed(() => cashOrders.value.reduce((s, o) => s + o.total, 0))
const qrisRevenue = computed(() => qrisOrders.value.reduce((s, o) => s + o.total, 0))

const qrisShare = computed(() =>
  totalRevenue.value > 0 ? Math.round((qrisRevenue.value / totalRevenue.value) * 100) : 0
)
const cashShare = computed(() => (totalRevenue.value > 0 ? 100 - qrisShare.value : 0))

const filteredRows = computed(() => {
  if (methodFilter.value === 'SEMUA') return validOrders.value
  return validOrders.value.filter((o) => o.pembayaran.metode === methodFilter.value)
})

const filteredSubtotal = computed(() =>
  filteredRows.value.reduce((s, o) => s + o.total, 0)
)

function downloadCsv() {
  if (!import.meta.client) return
  const header = 'ID Pesanan,Waktu,Meja/Gazebo,Metode,Status Bayar,Status Order,Total\n'
  const rows = filteredRows.value
    .map(
      (o) =>
        `${o.kodePesanan},${o.waktuPesan},${o.meja.nomorMeja},${o.pembayaran.metode},${o.pembayaran.statusBayar},${o.status},${o.total}`
    )
    .join('\n')
  const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'rekap-penjualan-janti-park.csv'
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[#F7F4ED] lg:flex-row">
    <SellerSidebar />

    <main class="flex-1 p-4 sm:p-6">
      <!-- Header -->
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-extrabold tracking-tight text-[#0F172A]">Rekap Penjualan Harian</h1>
          <p class="mt-0.5 text-sm text-[#475569]">
            Ringkasan otomatis pemasukan tunai di kasir dan QRIS
          </p>
        </div>

        <div class="flex items-center gap-2.5">
          <span
            class="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#E5E0D5] bg-white px-3.5 py-2 text-xs font-bold text-[#0F172A]"
          >
            <Calendar class="h-4 w-4 text-[#0369A1]" />
            Hari Ini · 28 Des 2026
          </span>
          <button
            type="button"
            class="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#0284C7] bg-white px-4 py-2 text-xs font-bold text-[#0369A1] hover:bg-[#E0F2FE]"
            @click="downloadCsv"
          >
            <Download class="h-4 w-4" />
            <span>Unduh CSV</span>
          </button>
        </div>
      </div>

      <!-- 4 KPI Cards -->
      <div class="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div class="rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-sm">
          <p class="text-xs font-bold text-[#475569]">Total Pesanan Masuk</p>
          <p class="mt-2 text-2xl font-extrabold text-[#0F172A] tabular-nums">
            {{ validOrders.length }} Order
          </p>
          <p class="mt-1 text-xs font-semibold text-[#0369A1]">
            {{ paidOrders.length }} sudah terverifikasi lunas
          </p>
        </div>

        <div class="rounded-2xl border border-[#0284C7]/35 bg-[#E0F2FE]/50 p-5 shadow-sm">
          <p class="text-xs font-bold text-[#0369A1]">Total Pemasukan (Lunas)</p>
          <p class="mt-2 text-2xl font-extrabold text-[#0369A1] tabular-nums">
            {{ formatRupiah(totalRevenue) }}
          </p>
          <p class="mt-1 text-xs font-semibold text-[#0369A1]/85">● Gabungan Tunai + QRIS</p>
        </div>

        <div class="rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-sm">
          <p class="text-xs font-bold text-[#475569]">Pemasukan Tunai (Kasir)</p>
          <p class="mt-2 text-2xl font-extrabold text-[#0F172A] tabular-nums">
            {{ formatRupiah(cashRevenue) }}
          </p>
          <p class="mt-1 text-xs font-semibold text-[#92400E]">
            {{ cashOrders.length }} transaksi · {{ cashShare }}%
          </p>
        </div>

        <div class="rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-sm">
          <p class="text-xs font-bold text-[#475569]">Pemasukan QRIS &amp; Midtrans</p>
          <p class="mt-2 text-2xl font-extrabold text-[#166534] tabular-nums">
            {{ formatRupiah(qrisRevenue) }}
          </p>
          <p class="mt-1 text-xs font-semibold text-[#166534]">
            {{ qrisOrders.length }} transaksi · {{ qrisShare }}%
          </p>
        </div>
      </div>

      <!-- Proportional QRIS vs Tunai Split Bar -->
      <div class="mt-4 rounded-2xl border border-[#E5E0D5] bg-white p-4 shadow-sm">
        <div class="flex items-center justify-between text-xs font-bold">
          <span class="text-[#0369A1]">Digital (QRIS / Midtrans) {{ qrisShare }}%</span>
          <span class="text-[#92400E]">Tunai Kasir {{ cashShare }}%</span>
        </div>
        <div class="mt-2 flex h-3 overflow-hidden rounded-full bg-[#F7F4ED]">
          <div class="bg-[#0284C7] transition-all" :style="{ width: `${qrisShare}%` }" />
          <div class="bg-[#FACC15] transition-all" :style="{ width: `${cashShare}%` }" />
        </div>
      </div>

      <!-- Daily Transaction History Table -->
      <div class="mt-5 overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D5] px-5 py-4">
          <h2 class="text-base font-extrabold text-[#0F172A]">Riwayat Transaksi Harian</h2>
          <div class="flex gap-1.5">
            <button
              v-for="m in (['SEMUA', 'MIDTRANS', 'QRIS', 'KASIR'] as const)"
              :key="m"
              type="button"
              class="min-h-[32px] rounded-full border px-3 py-1 text-xs font-bold transition"
              :class="
                methodFilter === m
                  ? 'border-[#0284C7] bg-[#0284C7] text-white'
                  : 'border-[#E5E0D5] bg-white text-[#475569] hover:border-[#0284C7]/50'
              "
              @click="methodFilter = m"
            >
              {{
                m === 'SEMUA'
                  ? 'Semua Metode'
                  : m === 'MIDTRANS'
                    ? 'Midtrans'
                    : m === 'QRIS'
                      ? 'QRIS'
                      : 'Tunai Kasir'
              }}
            </button>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-[#E5E0D5] bg-[#F7F4ED] text-xs font-bold text-[#475569] uppercase">
              <tr>
                <th class="px-5 py-3">ID Pesanan</th>
                <th class="px-4 py-3">Waktu</th>
                <th class="px-4 py-3">Meja / Gazebo</th>
                <th class="px-4 py-3">Metode Bayar</th>
                <th class="px-4 py-3">Status</th>
                <th class="px-5 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E5E0D5]">
              <tr
                v-for="row in filteredRows"
                :key="row.idPesanan"
                :class="row.pembayaran.statusBayar !== 'LUNAS' ? 'bg-[#FEF3C7]/35' : 'bg-white'"
              >
                <td class="px-5 py-3.5 font-extrabold text-[#0369A1] tabular-nums">
                  #{{ row.kodePesanan }}
                </td>
                <td class="px-4 py-3.5 text-[#475569] tabular-nums">{{ row.waktuPesan }}</td>
                <td class="px-4 py-3.5 font-semibold text-[#0F172A]">{{ row.meja.nomorMeja }}</td>
                <td class="px-4 py-3.5 font-medium text-[#0F172A]">
                  {{
                    row.pembayaran.metode === 'MIDTRANS'
                      ? row.pembayaran.midtransChannel
                        ? `Midtrans (${row.pembayaran.midtransChannel})`
                        : 'Midtrans Snap'
                      : row.pembayaran.metode === 'QRIS'
                        ? 'QRIS'
                        : 'Tunai (Kasir)'
                  }}
                </td>
                <td class="px-4 py-3.5">
                  <StatusBadge
                    :status="
                      row.status === 'MENUNGGU_PEMBAYARAN'
                        ? row.pembayaran.metode === 'MIDTRANS'
                          ? 'Menunggu Midtrans'
                          : 'Bayar di Kasir'
                        : row.status === 'BARU_LUNAS'
                          ? row.pembayaran.metode === 'MIDTRANS'
                            ? 'Lunas Midtrans'
                            : 'Lunas QRIS'
                          : row.status === 'DIMASAK'
                            ? 'Dimasak'
                            : row.status === 'SIAP_DIANTAR'
                              ? 'Siap Diantar'
                              : 'Selesai'
                    "
                  />
                </td>
                <td class="px-5 py-3.5 text-right font-extrabold text-[#0F172A] tabular-nums">
                  {{ formatRupiah(row.total) }}
                </td>
              </tr>
            </tbody>
            <tfoot class="border-t-2 border-[#E5E0D5] bg-[#F7F4ED]">
              <tr>
                <td colspan="5" class="px-5 py-3.5 text-xs font-bold text-[#475569]">
                  Subtotal {{ filteredRows.length }} transaksi ditampilkan
                </td>
                <td class="px-5 py-3.5 text-right text-base font-extrabold text-[#0369A1] tabular-nums">
                  {{ formatRupiah(filteredSubtotal) }}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </main>
  </div>
</template>
