<template>
  <div class="role-data-perm">
    <div class="flex justify-end mb-3">
      <el-button v-if="!editing" @click="editing = true">编辑</el-button>
      <template v-else>
        <el-button @click="cancelEdit">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </div>

    <div class="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <el-tabs v-model="activeTab" class="data-perm-tabs">
        <el-tab-pane
          v-for="tab in DATA_PERMISSION_TABS"
          :key="tab.key"
          :label="tab.label"
          :name="tab.key"
        >
          <div class="px-4 pb-4">
            <table class="data-perm-table w-full border-collapse text-sm">
              <tbody>
                <template v-for="mod in tab.modules" :key="mod.key">
                  <tr
                    v-for="(item, idx) in mod.items"
                    :key="item.key"
                    class="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td
                      v-if="idx === 0"
                      class="module-cell w-24 px-4 py-3 text-sm font-medium text-gray-700 bg-gray-50 border-r border-gray-100"
                      :rowspan="mod.items.length"
                    >
                      {{ mod.label }}
                    </td>
                    <td class="px-4 py-3 text-gray-700 border-r border-gray-100">
                      {{ item.label }}
                    </td>
                    <td class="w-40 px-4 py-3 text-center border-r border-gray-100">
                      <el-radio
                        :model-value="perms[`${tab.key}:${item.key}`]"
                        value="all"
                        :disabled="!editing"
                        @change="setPerm(`${tab.key}:${item.key}`, 'all')"
                      >
                        全部可见
                      </el-radio>
                    </td>
                    <td class="w-40 px-4 py-3 text-center">
                      <el-radio
                        :model-value="perms[`${tab.key}:${item.key}`]"
                        value="owned"
                        :disabled="!editing"
                        @change="setPerm(`${tab.key}:${item.key}`, 'owned')"
                      >
                        权限人可见
                      </el-radio>
                    </td>
                  </tr>
                </template>
              </tbody>
            </table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import {
  DATA_PERMISSION_TABS,
  type DataPermItemScope,
} from '@/constants/rolePermissions'
import { roleOrgApi } from '@/mock'

const props = defineProps<{
  roleId: number | null
}>()

const editing = ref(false)
const saving = ref(false)
const activeTab = ref(DATA_PERMISSION_TABS[0]?.key ?? 'sku')
const perms = ref<Record<string, DataPermItemScope>>({})
const backup = ref<Record<string, DataPermItemScope>>({})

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
  perms.value = await roleOrgApi.getDataPermissions(props.roleId)
  backup.value = { ...perms.value }
}

function setPerm(key: string, val: DataPermItemScope) {
  perms.value[key] = val
}

function cancelEdit() {
  perms.value = { ...backup.value }
  editing.value = false
}

async function save() {
  if (!props.roleId) return
  saving.value = true
  try {
    await roleOrgApi.saveDataPermissions(props.roleId, perms.value)
    backup.value = { ...perms.value }
    editing.value = false
    ElMessage.success('数据权限已保存')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.data-perm-tabs :deep(.el-tabs__header) {
  margin-bottom: 0;
  padding: 0 16px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}
.data-perm-tabs :deep(.el-tabs__nav-wrap::after) {
  height: 1px;
  background-color: #e5e7eb;
}
.data-perm-tabs :deep(.el-tabs__item) {
  height: 44px;
  line-height: 44px;
  font-size: 14px;
}
.data-perm-table tr:last-child {
  border-bottom: none;
}
.module-cell {
  vertical-align: middle;
  text-align: center;
}
</style>
