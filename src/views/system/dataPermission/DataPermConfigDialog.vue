<template>
  <el-dialog
    v-model="visible"
    title="配置数据权限"
    width="960px"
    :close-on-click-modal="false"
    destroy-on-close
    top="5vh"
    @closed="onClosed"
  >
    <!-- 规则信息 -->
    <div v-if="rule" class="grid grid-cols-3 gap-4 mb-4 pb-4 border-b border-gray-100 text-sm">
      <div>
        <span class="text-gray-400">规则名称：</span>
        <span class="text-gray-800">{{ rule.name }}</span>
      </div>
      <div>
        <span class="text-gray-400">规则描述：</span>
        <span class="text-gray-800">{{ rule.description || '-' }}</span>
      </div>
      <div>
        <span class="text-gray-400">应用成员：</span>
        <span class="text-gray-800">{{ rule.members || '-' }}</span>
      </div>
    </div>

    <el-tabs v-model="activeTab">
      <el-tab-pane v-for="tab in DATA_PERM_TABS" :key="tab.key" :label="tab.label" :name="tab.key">
        <div class="py-3">
          <div class="text-sm text-gray-600 mb-3">可见范围</div>
          <el-radio-group v-model="config[tab.key].scope" class="mb-4">
            <el-radio value="all">{{ tab.scopeLabels[0] }}</el-radio>
            <el-radio value="owned">{{ tab.scopeLabels[1] }}</el-radio>
            <el-radio value="specified">{{ tab.scopeLabels[2] }}</el-radio>
          </el-radio-group>

          <DataPermTransferPanel
            v-if="config[tab.key].scope === 'specified'"
            :tab-key="tab.key"
            :columns="TRANSFER_COLUMNS[tab.key]"
            :selected-ids="config[tab.key].selectedIds"
            :entity-label="tab.label.replace('权限', '')"
            @update:selected-ids="(ids) => (config[tab.key].selectedIds = ids)"
          />
        </div>
      </el-tab-pane>
    </el-tabs>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import DataPermTransferPanel from './DataPermTransferPanel.vue'
import { TRANSFER_COLUMNS } from './columnDefs'
import { DATA_PERM_TABS, defaultDataPermConfig } from '@/constants/dataPermission'
import { dataPermOrgApi } from '@/mock'
import type { DataPermConfig, DataPermission } from '@/types'

const props = defineProps<{
  modelValue: boolean
  rule: DataPermission | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'success'): void
}>()

const visible = ref(false)
const submitting = ref(false)
const activeTab = ref(DATA_PERM_TABS[0].key)
const config = reactive<DataPermConfig>(defaultDataPermConfig())

watch(
  () => props.modelValue,
  async (val) => {
    visible.value = val
    if (val && props.rule) {
      const saved = await dataPermOrgApi.getConfig(props.rule.id)
      Object.assign(config, saved)
      activeTab.value = 'shop'
    }
  },
)

watch(visible, (val) => emit('update:modelValue', val))

async function handleSubmit() {
  if (!props.rule) return
  submitting.value = true
  try {
    await dataPermOrgApi.saveConfig(props.rule.id, JSON.parse(JSON.stringify(config)))
    ElMessage.success('数据权限配置已保存')
    visible.value = false
    emit('success')
  } finally {
    submitting.value = false
  }
}

function onClosed() {
  Object.assign(config, defaultDataPermConfig())
}
</script>
