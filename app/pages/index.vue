<script setup lang="ts">
import { ArrowRight, QrCode, Smartphone, Store, Waves, RotateCcw } from 'lucide-vue-next'

const { tables, resetDemoData } = useWarungStore()
const demoTables = computed(() => tables.value.slice(0, 4))
</script>

<template>
  <div class="min-h-screen bg-[#F7F4ED] px-4 py-10 sm:px-6 lg:px-8">
    <div class="mx-auto max-w-5xl">
      <!-- Top Hero Banner -->
      <div class="relative overflow-hidden rounded-3xl bg-[#0284C7] p-8 text-white shadow-lg sm:p-10">
        <div class="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div class="max-w-xl">
            <span
              class="inline-flex items-center gap-2 rounded-full bg-[#FACC15] px-3 py-1 text-xs font-bold text-[#0F172A]"
            >
              <Waves class="h-3.5 w-3.5" />
              Proyek UAS PBO · Tiga Serangkai University
            </span>
            <h1 class="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Warung Kuliner Janti Park
            </h1>
            <p class="mt-3 text-base leading-relaxed text-[#E0F2FE]">
              Sistem pemesanan warung berbasis scan QR Code di meja &amp; gazebo tanpa login.
              Buka layar Pembeli dan Dashboard Kasir berdampingan untuk demo sinkronisasi real-time.
            </p>
          </div>
          <div class="flex shrink-0 flex-col gap-2.5 sm:flex-row md:flex-col">
            <NuxtLink
              to="/order/gazebo-05"
              class="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#F7F4ED] px-6 py-3 text-sm font-bold text-[#0F172A] shadow-sm transition hover:bg-white"
            >
              <Smartphone class="h-4 w-4 text-[#0369A1]" />
              <span>Buka Pembeli (Gazebo 05)</span>
              <ArrowRight class="h-4 w-4 text-[#E05A47]" />
            </NuxtLink>
            <NuxtLink
              to="/seller/orders"
              class="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-2 border-white/40 bg-[#0369A1] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#0369A1]/80"
            >
              <Store class="h-4 w-4" />
              <span>Buka Dashboard Kasir</span>
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- Two Surface Cards -->
      <div class="mt-8 grid gap-6 md:grid-cols-2">
        <div class="rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-sm">
          <div class="flex items-center gap-3">
            <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0369A1]">
              <QrCode class="h-5 w-5" />
            </div>
            <div>
              <h2 class="text-lg font-bold text-[#0F172A]">Simulasi Scan QR Meja / Gazebo</h2>
              <p class="text-sm text-[#475569]">Pilih meja untuk langsung masuk ke halaman menu pembeli</p>
            </div>
          </div>

          <div class="mt-5 grid grid-cols-2 gap-3">
            <NuxtLink
              to="/order/gazebo-05"
              class="flex items-center justify-between rounded-xl border-2 border-[#0284C7] bg-[#E0F2FE]/50 px-4 py-3 text-sm font-bold text-[#0369A1] transition hover:bg-[#E0F2FE]"
            >
              <span>Gazebo 05</span>
              <ArrowRight class="h-4 w-4 text-[#E05A47]" />
            </NuxtLink>
            <NuxtLink
              v-for="t in demoTables"
              :key="t.idMeja"
              :to="`/order/${t.slug}`"
              class="flex items-center justify-between rounded-xl border border-[#E5E0D5] bg-[#F7F4ED] px-4 py-3 text-sm font-semibold text-[#0F172A] transition hover:border-[#0284C7] hover:bg-[#E0F2FE]/40"
            >
              <span>{{ t.nomorMeja }}</span>
              <ArrowRight class="h-4 w-4 text-[#475569]" />
            </NuxtLink>
          </div>
        </div>

        <div class="rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-sm">
          <div class="flex items-center gap-3">
            <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#92400E]">
              <Store class="h-5 w-5" />
            </div>
            <div>
              <h2 class="text-lg font-bold text-[#0F172A]">Dashboard Kasir &amp; Dapur</h2>
              <p class="text-sm text-[#475569]">Kelola orderan per meja, stok menu, QR, dan rekap harian</p>
            </div>
          </div>

          <div class="mt-5 grid grid-cols-2 gap-3">
            <NuxtLink
              to="/seller/orders"
              class="rounded-xl border border-[#E5E0D5] bg-[#F7F4ED] px-4 py-3 text-sm font-semibold text-[#0F172A] transition hover:border-[#0284C7] hover:bg-[#E0F2FE]/40"
            >
              Orderan Masuk
            </NuxtLink>
            <NuxtLink
              to="/seller/menu"
              class="rounded-xl border border-[#E5E0D5] bg-[#F7F4ED] px-4 py-3 text-sm font-semibold text-[#0F172A] transition hover:border-[#0284C7] hover:bg-[#E0F2FE]/40"
            >
              Kelola Menu &amp; Stok
            </NuxtLink>
            <NuxtLink
              to="/seller/tables"
              class="rounded-xl border border-[#E5E0D5] bg-[#F7F4ED] px-4 py-3 text-sm font-semibold text-[#0F172A] transition hover:border-[#0284C7] hover:bg-[#E0F2FE]/40"
            >
              Daftar Meja &amp; QR
            </NuxtLink>
            <NuxtLink
              to="/seller/recap"
              class="rounded-xl border border-[#E5E0D5] bg-[#F7F4ED] px-4 py-3 text-sm font-semibold text-[#0F172A] transition hover:border-[#0284C7] hover:bg-[#E0F2FE]/40"
            >
              Rekap Harian
            </NuxtLink>
          </div>

          <button
            type="button"
            class="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#E05A47]"
            @click="resetDemoData"
          >
            <RotateCcw class="h-3.5 w-3.5" />
            <span>Reset Data Demo Awal</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
