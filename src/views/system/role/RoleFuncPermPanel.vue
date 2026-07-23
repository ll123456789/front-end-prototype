<template>
  <div class="role-func-perm">
    <div class="flex justify-end mb-3">
      <el-button v-if="!editing" @click="editing = true">编辑</el-button>
      <template v-else>
        <el-button @click="cancelEdit">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </div>

    <div class="flex border border-gray-200 rounded-lg overflow-hidden bg-white min-h-[420px]">
      <!-- 左侧模块 -->
      <div class="w-36 shrink-0 border-r border-gray-200 bg-gray-50">
        <div
          v-for="mod in PERMISSION_MODULES"
          :key="mod.key"
          class="module-item px-4 py-3 text-sm cursor-pointer border-b border-gray-100"
          :class="{ active: activeModule === mod.key }"
          @click="activeModule = mod.key"
        >
          {{ mod.label }}
        </div>
      </div>

      <!-- 右侧权限网格 -->
      <div class="flex-1 p-4 overflow-y-auto">
        <div v-if="currentModule" class="mb-4">
          <el-checkbox v-model="selectAll" :disabled="!editing">全选</el-checkbox>
        </div>

        <div v-for="group in currentModule?.groups ?? []" :key="group.label" class="mb-5">
          <div class="text-sm font-medium text-gray-700 mb-2">{{ group.label }}</div>
          <div class="flex flex-wrap gap-x-6 gap-y-2">
            <el-checkbox
              v-for="item in group.items"
              :key="item.key"
              :model-value="!!perms[item.key]"
              :disabled="!editing"
              @change="(val: boolean) => setPerm(item.key, val)"
            >
              {{ item.label }}
            </el-checkbox>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { PERMISSION_MODULES, allPermissionKeys } from '@/constants/rolePermissions'
import { roleOrgApi } from '@/mock'

const props = defineProps<{
  roleId: number | null
}>()

const editing = ref(false)
const saving = ref(false)
const activeModule = ref(PERMISSION_MODULES[0]?.key ?? 'settings')
const perms = ref<Record<string, boolean>>({})
const backup = ref<Record<string, boolean>>({})

const currentModule = computed(() => PERMISSION_MODULES.find((m) => m.key === activeModule.value))

const selectAll = computed({
  get() {
    const keys = allPermissionKeys(activeModule.value)
    return keys.length > 0 && keys.every((k) => perms.value[k])
  },
  set(val: boolean) {
    onSelectAll(val)
  },
})

watch(
  () => props.roleId,
  () => loadPerms(),
  { immediate: true },
)

async function loadPerms() {
  if (!props.roleId) {
    perms.value = {}
    return
  }
  editing.value = false
  perms.value = await roleOrgApi.getFuncPermissions(props.roleId)
  backup.value = { ...perms.value }
}

function setPerm(key: string, val: boolean) {
  perms.value[key] = val
}

function onSelectAll(val: boolean | string | number) {
  const checked = !!val
  allPermissionKeys(activeModule.value).forEach((k) => {
    perms.value[k] = checked
  })
}

function cancelEdit() {
  perms.value = { ...backup.value }
  editing.value = false
}

async function save() {
  if (!props.roleId) return
  saving.value = true
  try {
    await roleOrgApi.saveFuncPermissions(props.roleId, perms.value)
    backup.value = { ...perms.value }
    editing.value = false
    ElMessage.success('功能权限已保存')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.module-item:hover {
  background: #f3f4f6;
}
.module-item.active {
  background: #fff;
  color: #2563eb;
  font-weight: 500;
  border-right: 2px solid #2563eb;
  margin-right: -1px;
}
</style>
