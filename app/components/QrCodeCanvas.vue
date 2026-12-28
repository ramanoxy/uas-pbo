<script setup lang="ts">
import QRCode from 'qrcode'

const props = withDefaults(
  defineProps<{
    value: string
    size?: number
    dimmed?: boolean
  }>(),
  {
    size: 180,
    dimmed: false,
  }
)

const dataUrl = ref<string>('')

async function renderQr() {
  if (!import.meta.client) return
  try {
    dataUrl.value = await QRCode.toDataURL(props.value, {
      width: props.size * 2,
      margin: 1,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
    })
  } catch {
    dataUrl.value = ''
  }
}

watch(() => [props.value, props.size], renderQr, { immediate: true })
onMounted(renderQr)

defineExpose({ dataUrl })
</script>

<template>
  <div
    class="relative inline-flex items-center justify-center rounded-2xl border-2 border-[#E0F2FE] bg-white p-3 transition-opacity"
    :class="dimmed ? 'opacity-25' : ''"
    :style="{ width: `${size + 24}px`, height: `${size + 24}px` }"
  >
    <img
      v-if="dataUrl"
      :src="dataUrl"
      :alt="`QR Code ${value}`"
      :width="size"
      :height="size"
      class="rounded-lg"
    >
    <div
      v-else
      class="flex items-center justify-center rounded-lg bg-[#F7F4ED] text-xs font-medium text-[#475569]"
      :style="{ width: `${size}px`, height: `${size}px` }"
    >
      Memuat QR...
    </div>

    <!-- Center Janti Park badge (safe with ECC-H) -->
    <div
      class="pointer-events-none absolute flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#0284C7] shadow-sm"
    >
      <span class="h-2.5 w-2.5 rounded-full bg-[#FACC15]" />
    </div>
  </div>
</template>
