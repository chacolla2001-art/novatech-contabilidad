<template>
  <div class="space-y-1">
    <div
      v-for="node in tree"
      :key="node.id"
      :style="{ paddingLeft: `${node.level * 20}px` }"
    >
      <div
        class="flex items-center gap-2 py-1.5 px-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer group transition-colors"
        @click="$emit('select', node)"
      >
        <button
          v-if="node.children?.length"
          @click.stop="toggle(node.id)"
          class="w-5 h-5 flex items-center justify-center"
        >
          <Icon :icon="expanded.has(node.id) ? 'mdi:chevron-down' : 'mdi:chevron-right'" class="text-gray-400 text-sm" />
        </button>
        <span v-else class="w-5" />

        <Icon
          :icon="node.children?.length ? 'mdi:folder' : 'mdi:file-document-outline'"
          :class="node.children?.length ? 'text-primary-500' : 'text-gray-400'"
          class="flex-shrink-0"
        />

        <span class="text-sm font-mono text-gray-500 dark:text-gray-400">{{ node.code }}</span>
        <span class="text-sm flex-1 truncate">{{ node.name }}</span>

        <span class="text-sm font-medium text-right w-28 tabular-nums">
          {{ formatCurrency(node.balance || 0) }}
        </span>

        <div class="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
          <button @click.stop="$emit('edit', node)" class="text-gray-400 hover:text-primary-600">
            <Icon icon="mdi:pencil" class="text-sm" />
          </button>
          <button @click.stop="$emit('delete', node)" class="text-gray-400 hover:text-red-600">
            <Icon icon="mdi:delete" class="text-sm" />
          </button>
        </div>
      </div>

      <AccountTree
        v-if="node.children?.length && expanded.has(node.id)"
        :accounts="node.children"
        :level="(node.level || 1) + 1"
        @select="$emit('select', $event)"
        @edit="$emit('edit', $event)"
        @delete="$emit('delete', $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue'

const props = withDefaults(defineProps<{
  accounts: any[]
  level?: number
}>(), { level: 0 })

defineEmits<{
  select: [account: any]
  edit: [account: any]
  delete: [account: any]
}>()

const { formatCurrency } = useFormatters()

const expanded = ref(new Set<string>())

const toggle = (id: string) => {
  if (expanded.value.has(id)) expanded.value.delete(id)
  else expanded.value.add(id)
}

const tree = computed(() => {
  if (props.level > 0) return props.accounts
  const map = new Map<string | null, any[]>()
  for (const acc of props.accounts) {
    const pid = acc.parentId || null
    if (!map.has(pid)) map.set(pid, [])
    map.get(pid)!.push(acc)
  }
  const buildTree = (parentId: string | null): any[] => {
    const children = map.get(parentId) || []
    return children.map(c => ({ ...c, children: buildTree(c.id) }))
  }
  return buildTree(null)
})
</script>
