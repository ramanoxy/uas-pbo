<script setup lang="ts">
import type { MenuDTO } from '~/models'

const props = withDefaults(
  defineProps<{
    visualKey: MenuDTO['visualKey']
    gambar?: string
    alt?: string
    size?: 'sm' | 'md' | 'hero'
    dimmed?: boolean
  }>(),
  {
    alt: 'Menu Janti Park',
    size: 'md',
    dimmed: false,
  }
)

const defaultPhotoMap: Record<MenuDTO['visualKey'], string> = {
  gurame: '/images/menu/gurame-bakar.png',
  nila: '/images/menu/nila-goreng.png',
  lele: '/images/menu/lele-bakar.png',
  'es-jeruk': '/images/menu/es-jeruk.png',
  'es-teh': '/images/menu/es-teh.png',
  kangkung: '/images/menu/cah-kangkung.png',
  mendoan: '/images/menu/tempe-mendoan.png',
  sambal: '/images/menu/sambal-lalapan.png',
}

const imgFailed = ref(false)
const resolvedSrc = computed(() => props.gambar || defaultPhotoMap[props.visualKey])

watch(resolvedSrc, () => {
  imgFailed.value = false
})

const sizeClasses: Record<'sm' | 'md' | 'hero', string> = {
  sm: 'h-12 w-12 rounded-xl',
  md: 'h-[92px] w-[92px] rounded-full',
  hero: 'h-[196px] w-[196px] rounded-full',
}
</script>

<template>
  <div
    class="relative shrink-0 overflow-hidden bg-[#1E293B] shadow-[0_10px_22px_rgba(15,23,42,0.24)] ring-2 ring-[#0F172A]/85 transition-transform duration-300 ease-out"
    :class="[sizeClasses[size], dimmed ? 'opacity-45 grayscale-[30%]' : '']"
  >
    <!-- Real Menu Photo Slot (slightly scaled so dark ceramic rim fills circle cleanly edge-to-edge) -->
    <img
      v-if="resolvedSrc && !imgFailed"
      :src="resolvedSrc"
      :alt="alt"
      class="h-full w-full scale-[1.12] object-cover transition-transform duration-500 ease-out"
      loading="lazy"
      @error="imgFailed = true"
    >

    <!-- Editorial Vector Dish Fallback matching Figma -->
    <svg
      v-else
      viewBox="0 0 120 120"
      class="h-full w-full"
      aria-hidden="true"
    >
      <!-- Ceramic Inner Rim -->
      <circle cx="60" cy="60" r="58" fill="#1E293B" />
      <circle cx="60" cy="60" r="51" fill="#0F172A" />

      <!-- Gurame Bakar Madu -->
      <template v-if="visualKey === 'gurame' || visualKey === 'lele'">
        <circle cx="60" cy="60" r="46" fill="#15803D" />
        <ellipse cx="60" cy="60" rx="40" ry="34" fill="#166534" />
        <path
          d="M28 60 C38 42, 74 40, 88 58 L98 48 L96 72 L88 62 C74 80, 38 78, 28 60 Z"
          fill="#D97706"
          stroke="#92400E"
          stroke-width="2.5"
        />
        <path d="M46 49 L44 71 M56 47 L54 73 M66 48 L64 72 M76 51 L74 69" stroke="#78350F" stroke-width="2.2" stroke-linecap="round" />
        <circle cx="38" cy="56" r="2.2" fill="#FEF3C7" />
        <circle cx="80" cy="80" r="11" fill="#DC2626" stroke="#7F1D1D" stroke-width="2" />
        <circle cx="78" cy="78" r="3" fill="#FCA5A5" />
        <circle cx="42" cy="82" r="8" fill="#BBF7D0" stroke="#15803D" stroke-width="2" />
        <circle cx="54" cy="85" r="7" fill="#DCFCE7" stroke="#15803D" stroke-width="2" />
        <circle cx="78" cy="36" r="8" fill="#EF4444" stroke="#991B1B" stroke-width="1.5" />
        <path d="M74 36 H82 M78 32 V40" stroke="#FECACA" stroke-width="1.5" />
      </template>

      <!-- Nila Goreng Kremes -->
      <template v-else-if="visualKey === 'nila'">
        <circle cx="60" cy="60" r="46" fill="#166534" />
        <circle cx="60" cy="60" r="38" fill="#F59E0B" opacity="0.22" />
        <path
          d="M26 60 C38 41, 74 40, 86 58 L98 49 L95 71 L86 62 C74 80, 38 79, 26 60 Z"
          fill="#F59E0B"
          stroke="#B45309"
          stroke-width="2.5"
        />
        <path d="M46 48 L45 72 M56 46 L55 74 M66 47 L65 73" stroke="#92400E" stroke-width="2" stroke-linecap="round" />
        <circle cx="45" cy="40" r="3" fill="#FDE68A" />
        <circle cx="63" cy="37" r="2.5" fill="#FDE68A" />
        <circle cx="78" cy="79" r="10" fill="#DC2626" />
        <circle cx="42" cy="80" r="7.5" fill="#BBF7D0" />
      </template>

      <!-- Es Jeruk Peras -->
      <template v-else-if="visualKey === 'es-jeruk'">
        <circle cx="60" cy="60" r="47" fill="#FB923C" />
        <circle cx="60" cy="60" r="41" fill="#F97316" />
        <circle cx="50" cy="52" r="15" fill="#FDBA74" stroke="#FFF7ED" stroke-width="2.5" />
        <path d="M50 37 V67 M35 52 H65 M39 41 L61 63 M61 41 L39 63" stroke="#FFF7ED" stroke-width="1.6" />
        <circle cx="74" cy="64" r="12" fill="#FED7AA" stroke="#FFF7ED" stroke-width="2" />
        <path d="M74 52 V76 M62 64 H86" stroke="#FFF7ED" stroke-width="1.5" />
        <rect x="44" y="68" width="14" height="14" rx="3" fill="#FFFFFF" opacity="0.85" transform="rotate(14 51 75)" />
        <rect x="64" y="38" width="12" height="12" rx="3" fill="#FFFFFF" opacity="0.75" transform="rotate(-12 70 44)" />
      </template>

      <!-- Es Teh Manis -->
      <template v-else-if="visualKey === 'es-teh'">
        <circle cx="60" cy="60" r="47" fill="#B45309" />
        <circle cx="60" cy="60" r="40" fill="#92400E" />
        <rect x="38" y="42" width="18" height="18" rx="4" fill="#FEF3C7" opacity="0.85" transform="rotate(12 47 51)" />
        <rect x="60" y="54" width="18" height="18" rx="4" fill="#FFFFFF" opacity="0.8" transform="rotate(-15 69 63)" />
        <rect x="44" y="66" width="14" height="14" rx="3" fill="#FEF3C7" opacity="0.7" transform="rotate(20 51 73)" />
        <circle cx="72" cy="40" r="7" fill="#86EFAC" />
      </template>

      <!-- Cah Kangkung -->
      <template v-else-if="visualKey === 'kangkung'">
        <circle cx="60" cy="60" r="47" fill="#3F6212" />
        <circle cx="60" cy="60" r="41" fill="#4D7C0F" />
        <ellipse cx="46" cy="52" rx="14" ry="7" fill="#84CC16" transform="rotate(-25 46 52)" />
        <ellipse cx="72" cy="56" rx="15" ry="7" fill="#65A30D" transform="rotate(22 72 56)" />
        <ellipse cx="56" cy="72" rx="16" ry="7" fill="#84CC16" transform="rotate(10 56 72)" />
        <ellipse cx="64" cy="42" rx="12" ry="6" fill="#A3E635" transform="rotate(-12 64 42)" />
        <circle cx="52" cy="58" r="4" fill="#EF4444" />
        <circle cx="70" cy="68" r="3.5" fill="#EF4444" />
        <circle cx="62" cy="50" r="3" fill="#FEF3C7" />
      </template>

      <!-- Tempe Mendoan / Sambal -->
      <template v-else>
        <circle cx="60" cy="60" r="47" fill="#166534" />
        <rect x="30" y="38" width="38" height="24" rx="5" fill="#FDE68A" stroke="#D97706" stroke-width="2" transform="rotate(-14 49 50)" />
        <rect x="48" y="54" width="38" height="24" rx="5" fill="#FCD34D" stroke="#B45309" stroke-width="2" transform="rotate(10 67 66)" />
        <circle cx="44" cy="48" r="2" fill="#15803D" />
        <circle cx="58" cy="52" r="2" fill="#15803D" />
        <circle cx="68" cy="64" r="2" fill="#15803D" />
        <circle cx="38" cy="78" r="10" fill="#451A03" stroke="#78350F" stroke-width="2" />
        <circle cx="38" cy="78" r="3" fill="#EF4444" />
      </template>
    </svg>
  </div>
</template>
