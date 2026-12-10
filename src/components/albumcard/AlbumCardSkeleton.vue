<template>
	<div class="relative w-full h-full bg-[#121216] border border-white/[0.06] p-3.5 rounded-xl">
		<div class="relative w-full mb-3" :class="imageRatio === 'square' ? 'aspect-square' : 'aspect-[32/15]'">
			<Skeleton class="w-full h-full rounded-lg bg-[#222229]" />
		</div>
		<div>
			<Skeleton class="h-4 w-3/4 mb-2 rounded bg-[#24242c]" />
			<Skeleton v-if="showArtist" class="h-3 w-1/2 rounded bg-[#1e1e25]" />
		</div>
	</div>
</template>

<script setup lang="ts">
import { Skeleton } from '@/components/ui/skeleton'

defineProps({
	imageRatio: {
		type: String,
		default: 'square',
	},
	showArtist: {
		type: Boolean,
		default: false,
	},
})
</script> 
