<script setup lang="ts">
export type BadgeKind =
  | 'Lunas QRIS'
  | 'Lunas Midtrans'
  | 'Menunggu Midtrans'
  | 'Bayar di Kasir'
  | 'Baru (Lunas)'
  | 'Dimasak'
  | 'Siap Diantar'
  | 'Selesai'
  | 'Habis'
  | 'Dibatalkan'
  | 'Terisi'
  | 'Kosong'

const props = defineProps<{
  status: BadgeKind
}>()

const styleMap: Record<BadgeKind, { bg: string; text: string; dot: string }> = {
  'Lunas QRIS': { bg: 'bg-[#DCFCE7]', text: 'text-[#166534]', dot: 'bg-[#166534]' },
  'Lunas Midtrans': { bg: 'bg-[#DCFCE7]', text: 'text-[#166534]', dot: 'bg-[#0EA5E9]' },
  'Menunggu Midtrans': { bg: 'bg-[#E0F2FE]', text: 'text-[#0369A1]', dot: 'bg-[#0284C7]' },
  Selesai: { bg: 'bg-[#DCFCE7]', text: 'text-[#166534]', dot: 'bg-[#166534]' },
  'Bayar di Kasir': { bg: 'bg-[#FEF3C7]', text: 'text-[#92400E]', dot: 'bg-[#D97706]' },
  Dimasak: { bg: 'bg-[#FEF3C7]', text: 'text-[#92400E]', dot: 'bg-[#D97706]' },
  'Baru (Lunas)': { bg: 'bg-[#E0F2FE]', text: 'text-[#0369A1]', dot: 'bg-[#0284C7]' },
  'Siap Diantar': { bg: 'bg-[#E0F2FE]', text: 'text-[#0369A1]', dot: 'bg-[#0284C7]' },
  Terisi: { bg: 'bg-[#E0F2FE]', text: 'text-[#0369A1]', dot: 'bg-[#0284C7]' },
  Kosong: { bg: 'bg-[#F1F5F9]', text: 'text-[#475569]', dot: 'bg-[#64748B]' },
  Habis: { bg: 'bg-[#FEE2E2]', text: 'text-[#991B1B]', dot: 'bg-[#DC2626]' },
  Dibatalkan: { bg: 'bg-[#FEE2E2]', text: 'text-[#991B1B]', dot: 'bg-[#DC2626]' },
}

const badgeStyle = computed(() => styleMap[props.status] || styleMap.Kosong)
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold leading-none whitespace-nowrap"
    :class="[badgeStyle.bg, badgeStyle.text]"
  >
    <span class="h-1.5 w-1.5 rounded-full shrink-0" :class="badgeStyle.dot" />
    <span>{{ status }}</span>
  </span>
</template>
