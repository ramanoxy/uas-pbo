<script setup lang="ts">
import { Pencil, Plus, Search, X } from 'lucide-vue-next'
import type { KategoriMenu, MenuDTO } from '~/models'
import { formatRupiah } from '~/utils/format'

const { menus, toggleMenuStock, upsertMenu } = useWarungStore()

const searchQuery = ref('')
const selectedCat = ref<'Semua' | KategoriMenu>('Semua')
const categories: Array<'Semua' | KategoriMenu> = [
  'Semua',
  'Olahan Ikan',
  'Lauk Pendamping',
  'Minuman',
  'Camilan',
]

const filteredMenus = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return menus.value.filter((m) => {
    const matchCat = selectedCat.value === 'Semua' || m.kategori === selectedCat.value
    const matchQ = !q || m.nama.toLowerCase().includes(q)
    return matchCat && matchQ
  })
})

const availableCount = computed(() => menus.value.filter((m) => m.stokTersedia).length)
const soldOutCount = computed(() => menus.value.filter((m) => !m.stokTersedia).length)

// Modal State
const showModal = ref(false)
const editingId = ref<string | undefined>(undefined)
const form = reactive({
  nama: '',
  kategori: 'Olahan Ikan' as KategoriMenu,
  subKategori: 'Bakar',
  harga: 25000,
  deskripsi: '',
  porsi: 'Porsi 1 org',
  gambar: '',
  stokTersedia: true,
  visualKey: 'gurame' as MenuDTO['visualKey'],
})

function openAddModal() {
  editingId.value = undefined
  Object.assign(form, {
    nama: '',
    kategori: 'Olahan Ikan',
    subKategori: 'Bakar',
    harga: 25000,
    deskripsi: '',
    porsi: 'Porsi 1 org',
    gambar: '',
    stokTersedia: true,
    visualKey: 'gurame',
  })
  showModal.value = true
}

function openEditModal(menu: MenuDTO) {
  editingId.value = menu.idMenu
  Object.assign(form, {
    nama: menu.nama,
    kategori: menu.kategori,
    subKategori: menu.subKategori,
    harga: menu.harga,
    deskripsi: menu.deskripsi,
    porsi: menu.porsi,
    gambar: menu.gambar || '',
    stokTersedia: menu.stokTersedia,
    visualKey: menu.visualKey,
  })
  showModal.value = true
}

function saveMenu() {
  if (!form.nama.trim()) return
  upsertMenu({
    idMenu: editingId.value,
    nama: form.nama.trim(),
    kategori: form.kategori,
    subKategori: form.subKategori.trim() || 'Umum',
    harga: Number(form.harga) || 0,
    deskripsi: form.deskripsi.trim() || 'Menu spesial Warung Kuliner Janti Park.',
    porsi: form.porsi.trim() || 'Porsi 1 org',
    favoritCount: 120,
    gambar: form.gambar.trim() || undefined,
    stokTersedia: form.stokTersedia,
    visualKey: form.visualKey,
  })
  showModal.value = false
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[#F7F4ED] lg:flex-row">
    <SellerSidebar />

    <main class="flex-1 p-4 sm:p-6">
      <!-- Header -->
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-extrabold tracking-tight text-[#0F172A]">Kelola Menu &amp; Stok</h1>
          <p class="mt-0.5 text-sm text-[#475569]">
            Matikan stok untuk menonaktifkan menu habis secara otomatis di layar pembeli
          </p>
        </div>

        <button
          type="button"
          class="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#E05A47] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#C94635]"
          @click="openAddModal"
        >
          <Plus class="h-4 w-4" />
          <span>Tambah Menu</span>
        </button>
      </div>

      <!-- Toolbar: Search + Category Filter + Stock Count -->
      <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <div class="relative min-w-[240px]">
            <Search class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#475569]" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Cari nama menu..."
              class="min-h-[40px] w-full rounded-xl border border-[#E5E0D5] bg-white pr-3 pl-10 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0284C7] focus:outline-none"
            >
          </div>

          <button
            v-for="cat in categories"
            :key="cat"
            type="button"
            class="min-h-[38px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition"
            :class="
              selectedCat === cat
                ? 'border-[#0284C7] bg-[#0284C7] text-white'
                : 'border-[#E5E0D5] bg-white text-[#475569] hover:border-[#0284C7]/50'
            "
            @click="selectedCat = cat"
          >
            {{ cat }}
          </button>
        </div>

        <p class="text-xs font-bold text-[#475569]">
          <span class="text-[#166534]">{{ availableCount }} Tersedia</span>
          ·
          <span class="text-[#991B1B]">{{ soldOutCount }} Habis</span>
        </p>
      </div>

      <!-- Menu Table Card -->
      <div class="mt-5 overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-[#E5E0D5] bg-[#F7F4ED] text-xs font-bold text-[#475569] uppercase">
              <tr>
                <th class="px-5 py-3.5">Menu</th>
                <th class="px-4 py-3.5">Kategori</th>
                <th class="px-4 py-3.5">Harga</th>
                <th class="px-4 py-3.5">Status Stok</th>
                <th class="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E5E0D5]">
              <tr
                v-for="item in filteredMenus"
                :key="item.idMenu"
                :class="item.stokTersedia ? 'bg-white' : 'bg-[#F7F4ED]/70'"
              >
                <td class="px-5 py-3.5">
                  <div class="flex items-center gap-3.5">
                    <DishVisual
                      :visual-key="item.visualKey"
                      :gambar="item.gambar"
                      :alt="item.nama"
                      size="sm"
                      :dimmed="!item.stokTersedia"
                    />
                    <div>
                      <p
                        class="font-bold"
                        :class="item.stokTersedia ? 'text-[#0F172A]' : 'text-[#475569]'"
                      >
                        {{ item.nama }}
                      </p>
                      <p class="text-xs text-[#475569]">
                        {{
                          item.stokTersedia
                            ? item.porsi
                            : 'Disembunyikan sementara dari layar pembeli'
                        }}
                      </p>
                    </div>
                  </div>
                </td>
                <td class="px-4 py-3.5">
                  <span class="rounded-full bg-[#E0F2FE] px-2.5 py-1 text-xs font-semibold text-[#0369A1]">
                    {{ item.kategori }}
                  </span>
                </td>
                <td class="px-4 py-3.5 font-bold text-[#0F172A] tabular-nums">
                  {{ formatRupiah(item.harga) }}
                </td>
                <td class="px-4 py-3.5">
                  <div class="flex items-center gap-3">
                    <button
                      type="button"
                      role="switch"
                      :aria-checked="item.stokTersedia"
                      class="relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors"
                      :class="item.stokTersedia ? 'bg-[#0284C7]' : 'bg-[#CBD5E1]'"
                      @click="toggleMenuStock(item.idMenu)"
                    >
                      <span
                        class="inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform"
                        :class="item.stokTersedia ? 'translate-x-6' : 'translate-x-1'"
                      />
                    </button>
                    <StatusBadge v-if="!item.stokTersedia" status="Habis" />
                    <span v-else class="text-xs font-bold text-[#166534]">Tersedia</span>
                  </div>
                </td>
                <td class="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    class="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#0284C7]/40 bg-white px-3 py-1.5 text-xs font-bold text-[#0369A1] hover:bg-[#E0F2FE]"
                    @click="openEditModal(item)"
                  >
                    <Pencil class="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>

    <!-- Modal Tambah / Edit Menu -->
    <Transition name="modal-pop">
      <div
        v-if="showModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-[2px]"
        @click.self="showModal = false"
      >
      <div class="w-full max-w-[480px] rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-2xl">
        <div class="flex items-center justify-between border-b border-[#E5E0D5] pb-3.5">
          <h2 class="text-lg font-extrabold text-[#0F172A]">
            {{ editingId ? 'Edit Menu' : 'Tambah Menu Baru' }}
          </h2>
          <button
            type="button"
            class="flex h-9 w-9 items-center justify-center rounded-xl text-[#475569] hover:bg-[#F7F4ED]"
            @click="showModal = false"
          >
            <X class="h-5 w-5" />
          </button>
        </div>

        <form class="mt-4 space-y-3.5" @submit.prevent="saveMenu">
          <div>
            <label class="text-xs font-bold text-[#0F172A]">Nama Menu</label>
            <input
              v-model="form.nama"
              type="text"
              required
              placeholder="Contoh: Gurame Bakar Madu"
              class="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5E0D5] px-3.5 text-sm focus:border-[#0284C7] focus:outline-none"
            >
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="text-xs font-bold text-[#0F172A]">Kategori</label>
              <select
                v-model="form.kategori"
                class="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5E0D5] bg-white px-3 text-sm focus:border-[#0284C7] focus:outline-none"
              >
                <option value="Olahan Ikan">Olahan Ikan</option>
                <option value="Lauk Pendamping">Lauk Pendamping</option>
                <option value="Minuman">Minuman</option>
                <option value="Camilan">Camilan</option>
              </select>
            </div>
            <div>
              <label class="text-xs font-bold text-[#0F172A]">Harga (Rp)</label>
              <input
                v-model.number="form.harga"
                type="number"
                min="0"
                step="500"
                required
                class="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5E0D5] px-3.5 text-sm tabular-nums focus:border-[#0284C7] focus:outline-none"
              >
            </div>
          </div>

          <div>
            <label class="text-xs font-bold text-[#0F172A]">Deskripsi Singkat</label>
            <textarea
              v-model="form.deskripsi"
              rows="2"
              placeholder="Deskripsi menu untuk pembeli..."
              class="mt-1 w-full rounded-xl border border-[#E5E0D5] p-3 text-sm focus:border-[#0284C7] focus:outline-none"
            />
          </div>

          <div>
            <label class="text-xs font-bold text-[#0F172A]">
              URL Foto Menu Asli (opsional — kosongkan untuk ilustrasi default)
            </label>
            <input
              v-model="form.gambar"
              type="url"
              placeholder="https://... atau /images/gurame.jpg"
              class="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5E0D5] px-3.5 text-sm focus:border-[#0284C7] focus:outline-none"
            >
          </div>

          <div class="flex items-center justify-between rounded-xl bg-[#F7F4ED] px-3.5 py-2.5">
            <div>
              <p class="text-sm font-bold text-[#0F172A]">Stok Tersedia</p>
              <p class="text-xs text-[#475569]">Aktif — tampil di layar pembeli</p>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="form.stokTersedia"
              class="relative inline-flex h-7 w-12 items-center rounded-full transition-colors"
              :class="form.stokTersedia ? 'bg-[#0284C7]' : 'bg-[#CBD5E1]'"
              @click="form.stokTersedia = !form.stokTersedia"
            >
              <span
                class="inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform"
                :class="form.stokTersedia ? 'translate-x-6' : 'translate-x-1'"
              />
            </button>
          </div>

          <div class="flex justify-end gap-2.5 border-t border-[#E5E0D5] pt-4">
            <button
              type="button"
              class="min-h-[42px] rounded-xl border border-[#E5E0D5] px-4 py-2 text-sm font-bold text-[#475569] transition hover:bg-[#F7F4ED] active:scale-[0.98]"
              @click="showModal = false"
            >
              Batal
            </button>
            <button
              type="submit"
              class="min-h-[42px] rounded-xl bg-[#0284C7] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#0369A1] active:scale-[0.98]"
            >
              Simpan Menu
            </button>
          </div>
        </form>
      </div>
      </div>
    </Transition>
  </div>
</template>
