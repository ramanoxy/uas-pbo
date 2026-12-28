<script setup lang="ts">
import { BarChart3, ClipboardList, QrCode, UtensilsCrossed, Waves, ExternalLink } from 'lucide-vue-next'

const route = useRoute()
const { orders, tables } = useWarungStore()

const activeOrdersCount = computed(
  () => orders.value.filter((o) => o.status !== 'SELESAI' && o.status !== 'DIBATALKAN').length
)
const gazeboCount = computed(() => tables.value.filter((t) => t.tipe === 'Gazebo').length)
const mejaCount = computed(() => tables.value.filter((t) => t.tipe === 'Meja').length)

const navItems = [
  { label: 'Orderan Masuk', to: '/seller/orders', icon: ClipboardList, showBadge: true },
  { label: 'Menu & Stok', to: '/seller/menu', icon: UtensilsCrossed, showBadge: false },
  { label: 'Meja & QR', to: '/seller/tables', icon: QrCode, showBadge: false },
  { label: 'Rekap Harian', to: '/seller/recap', icon: BarChart3, showBadge: false },
]
</script>

<template>
  <aside
    class="no-print flex w-full flex-col border-b border-[#E5E0D5] bg-white lg:sticky lg:top-0 lg:h-screen lg:w-[248px] lg:shrink-0 lg:border-r lg:border-b-0"
  >
    <!-- Brand Header -->
    <div class="flex items-center justify-between gap-3 border-b border-[#E5E0D5] px-5 py-4 lg:py-5">
      <NuxtLink to="/" class="flex items-center gap-3">
        <div
          class="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0284C7] text-white shadow-sm"
        >
          <Waves class="h-5 w-5" />
        </div>
        <div>
          <p class="text-base font-bold leading-tight text-[#0F172A]">Janti Park</p>
          <p class="text-xs font-medium text-[#0369A1]">Kasir &amp; Dapur</p>
        </div>
      </NuxtLink>

      <NuxtLink
        to="/order/gazebo-05"
        target="_blank"
        class="inline-flex items-center gap-1 rounded-lg border border-[#E5E0D5] bg-[#F7F4ED] px-2.5 py-1.5 text-xs font-semibold text-[#0369A1] hover:bg-[#E0F2FE] lg:hidden"
      >
        <span>Buyer</span>
        <ExternalLink class="h-3.5 w-3.5" />
      </NuxtLink>
    </div>

    <!-- Navigation -->
    <nav class="flex gap-1.5 overflow-x-auto px-3 py-3 no-scrollbar lg:flex-1 lg:flex-col lg:gap-1 lg:px-3 lg:py-4">
      <NuxtLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="relative flex shrink-0 items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors"
        :class="
          route.path === item.to
            ? 'bg-[#E0F2FE] text-[#0369A1]'
            : 'text-[#475569] hover:bg-[#F7F4ED] hover:text-[#0F172A]'
        "
      >
        <span
          v-if="route.path === item.to"
          class="hidden lg:block absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#0284C7]"
        />
        <span class="flex items-center gap-2.5">
          <component :is="item.icon" class="h-[18px] w-[18px]" />
          <span>{{ item.label }}</span>
        </span>
        <span
          v-if="item.showBadge && activeOrdersCount > 0"
          class="inline-flex min-w-[22px] items-center justify-center rounded-full bg-[#E05A47] px-1.5 py-0.5 text-[11px] font-bold text-white tabular-nums"
        >
          {{ activeOrdersCount }}
        </span>
      </NuxtLink>
    </nav>

    <!-- Bottom Warung Status Card -->
    <div class="hidden border-t border-[#E5E0D5] p-4 lg:block">
      <div class="rounded-xl border border-[#E5E0D5] bg-[#F7F4ED] p-3.5">
        <div class="flex items-center gap-2">
          <span class="h-2 w-2 rounded-full bg-[#16A34A]" />
          <span class="text-xs font-bold text-[#166534]">Warung Buka</span>
        </div>
        <p class="mt-1 text-sm font-bold text-[#0F172A]">Warung Kuliner Janti Park</p>
        <p class="mt-0.5 text-xs text-[#475569]">
          {{ gazeboCount }} Gazebo · {{ mejaCount }} Meja · Sinkron Aktif
        </p>
        <NuxtLink
          to="/order/gazebo-05"
          target="_blank"
          class="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#0369A1]/25 bg-white px-3 py-2 text-xs font-semibold text-[#0369A1] transition hover:bg-[#E0F2FE]"
        >
          <span>Buka Layar Pembeli</span>
          <ExternalLink class="h-3.5 w-3.5" />
        </NuxtLink>
      </div>
    </div>
  </aside>
</template>
