<template>
  <FormDialog
    v-model="visible"
    title="分配用户"
    :width="720"
    submit-text="确定"
    :submitting="submitting"
    @submit="handleSubmit"
    @closed="reset"
  >
    <div class="flex items-center gap-2 mb-4">
      <el-select v-model="keywordField" style="width: 110px" size="default">
        <el-option label="用户名" value="username" />
        <el-option label="真实姓名" value="realName" />
      </el-select>
      <el-input
        v-model="keyword"
        placeholder="搜索内容"
        clearable
        class="flex-1"
        @keyup.enter="loadData(1)"
      >
        <template #suffix>
          <el-icon class="cursor-pointer text-gray-400" @click="loadData(1)"><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <el-table
      v-loading="loading"
      :data="list"
      size="small"
      row-key="id"
      max-height="360"
      @selection-change="onSelectionChange"
    >
      <el-table-column type="selection" width="44" align="center" />
      <el-table-column prop="username" label="用户名" width="100" />
      <el-table-column prop="realName" label="真实姓名" width="100" />
      <el-table-column prop="phone" label="手机号" width="130" />
      <el-table-column label="状态" width="80" align="center">
        <template #default="{ row }">
          <StatusBadge status="enabled" v-if="row.status === 'enabled'" />
          <StatusBadge status="disabled" v-else />
        </template>
      </el-table-column>
    </el-table>

    <div class="flex justify-end mt-3">
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, prev, pager, next, sizes, jumper"
        background
        small
        @current-change="loadData"
        @size-change="loadData(1)"
      />
    </div>
  </FormDialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import FormDialog from '@/components/FormDialog.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { orgApi } from '@/mock'
import type { User } from '@/types'

const props = defineProps<{
  modelValue: boolean
  deptId: number | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'success'): void
}>()

const visible = ref(false)
const loading = ref(false)
const submitting = ref(false)
const list = ref<User[]>([])
const selected = ref<User[]>([])
const keyword = ref('')
const keywordField = ref('username')
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)

watch(
  () => props.modelValue,
  (val) => {
    visible.value = val
    if (val && props.deptId) loadData(1)
  },
)

watch(visible, (val) => emit('update:modelValue', val))

async function loadData(p = page.value) {
  if (!props.deptId) return
  page.value = p
  loading.value = true
  try {
    const res = await orgApi.listAssignableUsers({
      deptId: props.deptId,
      page: page.value,
      pageSize: pageSize.value,
      keyword: keyword.value,
      keywordField: keywordField.value,
    })
    list.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function onSelectionChange(rows: User[]) {
  selected.value = rows
}

async function handleSubmit() {
  if (!props.deptId || selected.value.length === 0) {
    ElMessage.warning('请选择要分配的用户')
    return
  }
  submitting.value = true
  try {
    await orgApi.assignUsers(
      props.deptId,
      selected.value.map((u) => u.id),
    )
    ElMessage.success(`已分配 ${selected.value.length} 名用户`)
    visible.value = false
    emit('success')
  } finally {
    submitting.value = false
  }
}

function reset() {
  keyword.value = ''
  selected.value = []
  page.value = 1
}
</script>
