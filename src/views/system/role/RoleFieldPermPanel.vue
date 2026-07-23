<template>
  <div class="role-field-perm">
    <div class="flex justify-end mb-3">
      <el-button v-if="!editing" @click="editing = true">编辑</el-button>
      <template v-else>
        <el-button @click="cancelEdit">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </div>

    <div class="bg-white rounded-lg border border-gray-200">
      <el-table :data="FIELD_PERMISSION_ITEMS" size="small">
        <el-table-column prop="label" label="字段" min-width="200" />
        <el-table-column label="可见" width="120" align="center">
          <template #default="{ row }">
            <el-radio
              :model-value="fieldPerms[row.key]"
              value="visible"
              :disabled="!editing"
              @change="fieldPerms[row.key] = 'visible'"
            />
          </template>
        </el-table-column>
        <el-table-column label="不可见" width="120" align="center">
          <template #default="{ row }">
            <el-radio
              :model-value="fieldPerms[row.key]"
              value="hidden"
              :disabled="!editing"
              @change="fieldPerms[row.key] = 'hidden'"
            />
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { FIELD_PERMISSION_ITEMS } from '@/constants/rolePermissions'
import { roleOrgApi } from '@/mock'

const props = defineProps<{
  roleId: number | null
}>()

const editing = ref(false)
const saving = ref(false)
const fieldPerms = ref<Record<string, 'visible' | 'hidden'>>({})
const backup = ref<Record<string, 'visible' | 'hidden'>>({})

watch(
  () => props.roleId,
  () => loadPerms(),
  { immediate: true },
)

async function loadPerms() {
  if (!props.roleId) {
    fieldPerms.value = {}
    return
  }
  editing.value = false
  fieldPerms.value = await roleOrgApi.getFieldPermissions(props.roleId)
  backup.value = { ...fieldPerms.value }
}

function cancelEdit() {
  fieldPerms.value = { ...backup.value }
  editing.value = false
}

async function save() {
  if (!props.roleId) return
  saving.value = true
  try {
    await roleOrgApi.saveFieldPermissions(props.roleId, fieldPerms.value)
    backup.value = { ...fieldPerms.value }
    editing.value = false
    ElMessage.success('字段权限已保存')
  } finally {
    saving.value = false
  }
}
</script>
