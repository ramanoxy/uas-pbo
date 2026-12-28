<script setup lang="ts">
import { Download, ExternalLink, Plus, Printer, Waves, X } from 'lucide-vue-next'
import QRCode from 'qrcode'
import type { MejaDTO, TipeMeja } from '~/models'

const { tables, addTable } = useWarungStore()

const filterType = ref<'Semua' | TipeMeja>('Semua')
const filteredTables = computed(() =>
  filterType.value === 'Semua'
    ? tables.value
    : tables.value.filter((t) => t.tipe === filterType.value)
)

const occupiedCount = computed(() => tables.value.filter((t) => t.status === 'Terisi').length)
const emptyCount = computed(() => tables.value.filter((t) => t.status === 'Kosong').length)

// Printable Preview Modal
const previewTable = ref<MejaDTO | null>(null)
const showAddModal = ref(false)
const newTableName = ref('')
const newTableType = ref<TipeMeja>('Gazebo')

function getOrderUrl(slug: string): string {
  if (import.meta.client) {
    return `${window.location.origin}/order/${slug}`
  }
  return `https://janti-park.id/order/${slug}`
}

async function downloadQrPng(table: MejaDTO) {
  if (!import.meta.client) return
  const dataUrl = await QRCode.toDataURL(getOrderUrl(table.slug), {
    width: 600,
    margin: 2,
    errorCorrectionLevel: 'H',
  })
  const link = document.createElement('a')
  link.href = dataUrl
  link.download = `qr-${table.slug}.png`
  link.click()
}

function handleAddTable() {
  if (!newTableName.value.trim()) return
  addTable(newTableName.value, newTableType.value)
  newTableName.value = ''
  showAddModal.value = false
}

function triggerPrint() {
  if (import.meta.client) window.print()
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[#F7F4ED] lg:flex-row">
    <SellerSidebar />

    <main class="no-print flex-1 p-4 sm:p-6">
      <!-- Header -->
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-extrabold tracking-tight text-[#0F172A]">Daftar Meja &amp; QR Code</h1>
          <p class="mt-0.5 text-sm text-[#475569]">
            Status Terisi/Kosong otomatis mengikuti order aktif · Cetak ulang QR kapan saja
          </p>
        </div>

        <button
          type="button"
          class="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#E05A47] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#C94635]"
          @click="showAddModal = true"
        >
          <Plus class="h-4 w-4" />
          <span>Tambah Meja / Gazebo</span>
        </button>
      </div>

      <!-- Filter & Summary Strip -->
      <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div class="flex gap-2">
          <button
            v-for="f in (['Semua', 'Meja', 'Gazebo'] as const)"
            :key="f"
            type="button"
            class="min-h-[36px] rounded-full border px-4 py-1.5 text-xs font-bold transition"
            :class="
              filterType === f
                ? 'border-[#0284C7] bg-[#0284C7] text-white'
                : 'border-[#E5E0D5] bg-white text-[#475569] hover:border-[#0284C7]/50'
            "
            @click="filterType = f"
          >
            {{ f }}
          </button>
        </div>

        <div class="flex items-center gap-2">
          <StatusBadge status="Terisi" />
          <span class="text-xs font-bold text-[#0369A1] tabular-nums">{{ occupiedCount }}</span>
          <span class="text-[#CBD5E1]">|</span>
          <StatusBadge status="Kosong" />
          <span class="text-xs font-bold text-[#475569] tabular-nums">{{ emptyCount }}</span>
        </div>
      </div>

      <!-- 4-Column Table QR Cards Grid -->
      <div class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <article
          v-for="table in filteredTables"
          :key="table.idMeja"
          class="flex flex-col items-center rounded-2xl border border-[#E5E0D5] bg-white p-4 text-center shadow-sm"
        >
          <div class="flex w-full items-center justify-between">
            <h2 class="text-base font-extrabold text-[#0F172A]">{{ table.nomorMeja }}</h2>
            <StatusBadge :status="table.status" />
          </div>

          <div class="my-4">
            <QrCodeCanvas :value="getOrderUrl(table.slug)" :size="136" />
          </div>

          <div class="flex w-full gap-2">
            <button
              type="button"
              class="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0284C7] px-3 py-2 text-xs font-bold text-white hover:bg-[#0369A1]"
              @click="previewTable = table"
            >
              <Printer class="h-3.5 w-3.5" />
              <span>Cetak QR</span>
            </button>
            <button
              type="button"
              class="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-[#0284C7]/40 bg-white px-3 py-2 text-xs font-bold text-[#0369A1] hover:bg-[#E0F2FE]"
              @click="downloadQrPng(table)"
            >
              <Download class="h-3.5 w-3.5" />
              <span>Unduh</span>
            </button>
          </div>

          <NuxtLink
            :to="`/order/${table.slug}`"
            target="_blank"
            class="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0369A1] hover:underline"
          >
            <span>Tes link /order/{{ table.slug }}</span>
            <ExternalLink class="h-3 w-3" />
          </NuxtLink>
        </article>
      </div>
    </main>

    <!-- Preview Cetak QR Meja Modal -->
    <Transition name="modal-pop">
      <div
        v-if="previewTable"
        class="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-[2px]"
        @click.self="previewTable = null"
      >
      <div class="w-full max-w-[420px] overflow-hidden rounded-3xl border-2 border-[#0284C7] bg-white shadow-2xl">
        <!-- Printable Table-Tent Header -->
        <div class="bg-[#0284C7] px-6 py-5 text-center text-white">
          <div class="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
            <Waves class="h-5 w-5 text-[#FACC15]" />
          </div>
          <p class="mt-2 text-xs font-extrabold tracking-widest uppercase">
            Warung Kuliner Janti Park
          </p>
          <p class="mt-0.5 text-xs text-[#E0F2FE]">Pesan Langsung dari Tempat Duduk Anda</p>
        </div>

        <div class="p-6 text-center">
          <span
            class="inline-block rounded-2xl bg-[#FACC15] px-6 py-2 text-2xl font-extrabold tracking-wide text-[#0F172A] uppercase"
          >
            {{ previewTable.nomorMeja }}
          </span>

          <div class="mt-4 flex justify-center">
            <QrCodeCanvas :value="getOrderUrl(previewTable.slug)" :size="190" />
          </div>

          <p class="mt-2 text-xs font-semibold text-[#0369A1]">
            janti-park.id/order/{{ previewTable.slug }}
          </p>

          <div class="mt-4 rounded-2xl bg-[#F7F4ED] p-3.5 text-left text-xs font-semibold text-[#0F172A] space-y-1.5">
            <p>1. Scan QR pakai kamera HP</p>
            <p>2. Pilih menu &amp; bayar (QRIS / Kasir)</p>
            <p>3. Tunggu santai, pesanan diantar ke meja</p>
          </div>

          <div class="no-print mt-5 flex gap-2.5">
            <button
              type="button"
              class="min-h-[42px] flex-1 rounded-xl border border-[#E5E0D5] px-4 py-2 text-sm font-bold text-[#475569] hover:bg-[#F7F4ED]"
              @click="previewTable = null"
            >
              Tutup
            </button>
            <button
              type="button"
              class="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0369A1] active:scale-[0.98]"
              @click="triggerPrint"
            >
              <Printer class="h-4 w-4" />
              <span>Cetak Kartu</span>
            </button>
          </div>
        </div>
      </div>
      </div>
    </Transition>

    <!-- Modal Tambah Meja/Gazebo -->
    <Transition name="modal-pop">
      <div
        v-if="showAddModal"
        class="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-[2px]"
        @click.self="showAddModal = false"
      >
      <div class="w-full max-w-[400px] rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-2xl">
        <div class="flex items-center justify-between border-b border-[#E5E0D5] pb-3">
          <h2 class="text-lg font-extrabold text-[#0F172A]">Tambah Meja / Gazebo</h2>
          <button
            type="button"
            class="flex h-9 w-9 items-center justify-center rounded-xl text-[#475569] hover:bg-[#F7F4ED]"
            @click="showAddModal = false"
          >
            <X class="h-5 w-5" />
          </button>
        </div>

        <form class="mt-4 space-y-4" @submit.prevent="handleAddTable">
          <div>
            <label class="text-xs font-bold text-[#0F172A]">Tipe</label>
            <div class="mt-1.5 grid grid-cols-2 gap-2">
              <button
                v-for="t in (['Gazebo', 'Meja'] as const)"
                :key="t"
                type="button"
                class="min-h-[40px] rounded-xl border-2 text-sm font-bold transition"
                :class="
                  newTableType === t
                    ? 'border-[#0284C7] bg-[#E0F2FE] text-[#0369A1]'
                    : 'border-[#E5E0D5] bg-white text-[#475569]'
                "
                @click="newTableType = t"
              >
                {{ t }}
              </button>
            </div>
          </div>

          <div>
            <label class="text-xs font-bold text-[#0F172A]">Nama / Nomor</label>
            <input
              v-model="newTableName"
              type="text"
              required
              :placeholder="newTableType === 'Gazebo' ? 'Contoh: Gazebo 06' : 'Contoh: Meja 05'"
              class="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5E0D5] px-3.5 text-sm focus:border-[#0284C7] focus:outline-none"
            >
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              class="min-h-[40px] rounded-xl border border-[#E5E0D5] px-4 py-2 text-sm font-bold text-[#475569]"
              @click="showAddModal = false"
            >
              Batal
            </button>
            <button
              type="submit"
              class="min-h-[40px] rounded-xl bg-[#0284C7] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#0369A1] active:scale-[0.98]"
            >
              Generate QR
            </button>
          </div>
        </form>
      </div>
      </div>
    </Transition>
  </div>
</template>
