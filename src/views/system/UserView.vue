<template>
  <div>
    <CrudPage
      ref="crudRef"
      :config="config"
      :api="userApi"
      @selection-change="selectedUsers = $event as User[]"
    >
      <template #header-actions>
        <el-button type="primary" @click="openCreateDialog">添加用户</el-button>
        <el-button :disabled="!selectedUsers.length" @click="openBatchTransferDialog">负责人交接</el-button>
        <el-button :disabled="!selectedUsers.length" @click="openBatchChangeDeptDialog">调整部门</el-button>
        <el-button :disabled="!selectedUsers.length" @click="openBatchAssignRoleDialog">分配角色</el-button>
        <el-button :disabled="!selectedUsers.length" @click="openBatchAssignDataPermDialog">分配数据权限</el-button>
        <el-button :disabled="!selectedUsers.length" @click="openBatchAuthLinkDialog">授权领星</el-button>
        <el-button :disabled="!selectedUsers.length" @click="openBatchAuthFeishuDialog">授权飞书</el-button>
        <el-button :disabled="!selectedUsers.length" @click="batchEnable">启用</el-button>
        <el-button :disabled="!selectedUsers.length" @click="batchDisable">停用</el-button>
        <span class="ml-auto text-sm text-gray-400">
          已选 <span class="text-gray-700 font-medium">{{ selectedUsers.length }}</span> 条信息
        </span>
      </template>

      <template #col-thirdPartyAuth="{ row }">
        <span v-if="row.thirdPartyAuth && row.thirdPartyAuth.length">
          <el-tag
            v-for="auth in row.thirdPartyAuth"
            :key="auth.platform"
            size="small"
            type="info"
            style="margin-right: 4px"
          >
            {{ auth.platform }}: {{ auth.externalId }}
          </el-tag>
        </span>
        <span v-else class="text-gray-400">未授权</span>
      </template>

      <template #col-status="{ row }">
        <el-tag :type="row.status === 'enabled' ? 'success' : 'danger'" size="small">
          {{ row.status === 'enabled' ? '启用' : '停用' }}
        </el-tag>
      </template>

      <template #extra-operations="{ row }">
        <span class="op-btn" @click="openAuthLink(row)">授权领星</span>
        <span class="op-btn" @click="openAuthFeishu(row)">授权飞书</span>
      </template>
    </CrudPage>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="formVisible"
      :title="editingId ? '编辑用户' : '添加用户'"
      width="680px"
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="formModel" :rules="formRules" label-width="100px" class="mt-2">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="用户名" prop="username">
              <el-input v-model="formModel.username" :disabled="!!editingId" placeholder="请输入用户名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="真实姓名" prop="realName">
              <el-input v-model="formModel.realName" placeholder="请输入真实姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="formModel.phone" placeholder="请输入手机号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="formModel.email" placeholder="请输入邮箱" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="密码" prop="password">
              <el-input v-model="formModel.password" type="password" show-password :disabled="!!editingId" placeholder="请输入密码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="角色" prop="role">
              <el-select v-model="formModel.role" placeholder="请选择角色" class="w-full">
                <el-option v-for="opt in roleOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="部门" prop="dept">
              <el-select v-model="formModel.dept" placeholder="请选择部门" class="w-full">
                <el-option v-for="opt in deptOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="数据权限组" prop="dataPermGroup">
              <el-select v-model="formModel.dataPermGroup" placeholder="请选择数据权限组" class="w-full">
                <el-option v-for="opt in dataPermGroupOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="岗位" prop="position">
              <el-select v-model="formModel.position" placeholder="请选择岗位" class="w-full">
                <el-option v-for="opt in positionOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="上级主管" prop="supervisor">
              <el-select v-model="formModel.supervisor" placeholder="请选择上级主管" clearable class="w-full">
                <el-option v-for="opt in supervisorOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col v-if="editingId" :span="12">
            <el-form-item label="状态" prop="status">
              <el-radio-group v-model="formModel.status">
                <el-radio value="enabled">启用</el-radio>
                <el-radio value="disabled">停用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="formSubmitting" @click="submitForm">确认</el-button>
      </template>
    </el-dialog>

    <!-- 批量负责人交接 -->
    <el-dialog v-model="batchTransferVisible" title="负责人交接" width="420px" :close-on-click-modal="false">
      <el-form label-width="100px">
        <el-form-item label="已选用户">
          <span class="text-gray-600">{{ selectedUsers.length }} 人</span>
        </el-form-item>
        <el-form-item label="新负责人" required>
          <el-select v-model="batchTransferValue" placeholder="请选择新负责人" class="w-full">
            <el-option v-for="opt in supervisorOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="batchTransferVisible = false">取消</el-button>
        <el-button type="primary" :loading="batchSubmitting" @click="submitBatchTransfer">确认</el-button>
      </template>
    </el-dialog>

    <!-- 批量调整部门 -->
    <el-dialog v-model="batchChangeDeptVisible" title="调整部门" width="420px" :close-on-click-modal="false">
      <el-form label-width="100px">
        <el-form-item label="已选用户">
          <span class="text-gray-600">{{ selectedUsers.length }} 人</span>
        </el-form-item>
        <el-form-item label="目标部门" required>
          <el-select v-model="batchChangeDeptValue" placeholder="请选择目标部门" class="w-full">
            <el-option v-for="opt in deptOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="batchChangeDeptVisible = false">取消</el-button>
        <el-button type="primary" :loading="batchSubmitting" @click="submitBatchChangeDept">确认</el-button>
      </template>
    </el-dialog>

    <!-- 批量分配角色 -->
    <el-dialog v-model="batchAssignRoleVisible" title="分配角色" width="420px" :close-on-click-modal="false">
      <el-form label-width="100px">
        <el-form-item label="已选用户">
          <span class="text-gray-600">{{ selectedUsers.length }} 人</span>
        </el-form-item>
        <el-form-item label="目标角色" required>
          <el-select v-model="batchAssignRoleValue" placeholder="请选择目标角色" class="w-full">
            <el-option v-for="opt in roleOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="batchAssignRoleVisible = false">取消</el-button>
        <el-button type="primary" :loading="batchSubmitting" @click="submitBatchAssignRole">确认</el-button>
      </template>
    </el-dialog>

    <!-- 批量分配数据权限 -->
    <el-dialog v-model="batchAssignDataPermVisible" title="分配数据权限" width="420px" :close-on-click-modal="false">
      <el-form label-width="100px">
        <el-form-item label="已选用户">
          <span class="text-gray-600">{{ selectedUsers.length }} 人</span>
        </el-form-item>
        <el-form-item label="目标权限组" required>
          <el-select v-model="batchAssignDataPermValue" placeholder="请选择数据权限组" class="w-full">
            <el-option v-for="opt in dataPermGroupOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="batchAssignDataPermVisible = false">取消</el-button>
        <el-button type="primary" :loading="batchSubmitting" @click="submitBatchAssignDataPerm">确认</el-button>
      </template>
    </el-dialog>

    <!-- 批量授权领星 -->
    <el-dialog v-model="batchAuthLinkVisible" title="授权领星" width="420px" :close-on-click-modal="false">
      <el-form label-width="100px">
        <el-form-item label="已选用户">
          <span class="text-gray-600">{{ selectedUsers.length }} 人</span>
        </el-form-item>
        <el-form-item label="领星账号ID" required>
          <el-input v-model="batchAuthLinkValue" placeholder="请输入领星账号ID" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="batchAuthLinkVisible = false">取消</el-button>
        <el-button type="primary" :loading="batchSubmitting" @click="submitBatchAuthLink">确认授权</el-button>
      </template>
    </el-dialog>

    <!-- 批量授权飞书 -->
    <el-dialog v-model="batchAuthFeishuVisible" title="授权飞书" width="420px" :close-on-click-modal="false">
      <el-form label-width="100px">
        <el-form-item label="已选用户">
          <span class="text-gray-600">{{ selectedUsers.length }} 人</span>
        </el-form-item>
        <el-form-item label="飞书 Open ID" required>
          <el-input v-model="batchAuthFeishuValue" placeholder="请输入飞书 Open User ID" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="batchAuthFeishuVisible = false">取消</el-button>
        <el-button type="primary" :loading="batchSubmitting" @click="submitBatchAuthFeishu">确认授权</el-button>
      </template>
    </el-dialog>

    <!-- 单条授权领星 -->
    <el-dialog v-model="linkAuthVisible" title="授权领星" width="420px" :close-on-click-modal="false">
      <el-form :model="linkAuthForm" label-width="90px">
        <el-form-item label="用户">
          <span>{{ linkAuthTarget?.realName }}</span>
        </el-form-item>
        <el-form-item label="外部账号ID" required>
          <el-input v-model="linkAuthForm.externalId" placeholder="请输入领星账号ID" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="linkAuthVisible = false">取消</el-button>
        <el-button type="primary" :loading="linkAuthLoading" @click="submitLinkAuth">确认授权</el-button>
      </template>
    </el-dialog>

    <!-- 单条授权飞书 -->
    <el-dialog v-model="feishuAuthVisible" title="授权飞书" width="420px" :close-on-click-modal="false">
      <el-form :model="feishuAuthForm" label-width="90px">
        <el-form-item label="用户">
          <span>{{ feishuAuthTarget?.realName }}</span>
        </el-form-item>
        <el-form-item label="飞书用户ID" required>
          <el-input v-model="feishuAuthForm.externalId" placeholder="请输入飞书 Open User ID" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="feishuAuthVisible = false">取消</el-button>
        <el-button type="primary" :loading="feishuAuthLoading" @click="submitFeishuAuth">确认授权</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import CrudPage from '@/components/crud/CrudPage.vue'
import type { CrudPageConfig } from '@/components/crud/types'
import { userApi } from '@/mock'
import { roles, departments, users } from '@/mock/data'
import type { User } from '@/types'

// ---------------- 选项 ----------------
const roleOptions = computed(() => roles.map((r) => ({ label: r.name, value: r.name })))

const deptOptions = computed(() =>
  departments.map((d) => ({ label: d.name, value: resolveDeptPath(d.id) })),
)

function resolveDeptPath(deptId: number): string {
  const parts: string[] = []
  let id: number | null = deptId
  const visited = new Set<number>()
  while (id) {
    if (visited.has(id)) break
    visited.add(id)
    const d = departments.find((x) => x.id === id)
    if (!d) break
    parts.unshift(d.name)
    id = d.parentId
  }
  return parts.join('/')
}

const dataPermGroupOptions = computed(() =>
  [...new Set(users.map((u) => u.dataPermGroup))].map((g) => ({ label: g, value: g })),
)

const positionOptions = computed(() =>
  [...new Set(users.map((u) => u.position))].map((p) => ({ label: p, value: p })),
)

const supervisorOptions = computed(() =>
  users.map((u) => ({ label: u.realName, value: u.realName })),
)

// ---------------- CrudPage 配置 ----------------
const config: CrudPageConfig = {
  title: '用户管理',
  description: '管理系统用户及其权限与第三方授权',
  entityLabel: '用户',
  keywordOptions: [
    { label: '用户名', value: 'username' },
    { label: '真实姓名', value: 'realName' },
    { label: '手机号', value: 'phone' },
    { label: '邮箱', value: 'email' },
  ],
  keywordPlaceholder: '输入用户名/姓名/手机号/邮箱搜索',
  hideCreate: true,
  hideDelete: true,
  selectable: true,
  hideEdit: false,
  hideDetail: false,
  hideStatusToggle: false,
  customForm: true,
  customDetail: true,
  filters: [
    {
      param: 'role',
      label: '角色',
      type: 'select',
      options: roleOptions.value,
    },
    {
      param: 'dept',
      label: '部门',
      type: 'select',
      options: deptOptions.value,
    },
    {
      param: 'status',
      label: '状态',
      type: 'select',
      options: [
        { label: '启用', value: 'enabled' },
        { label: '停用', value: 'disabled' },
      ],
    },
  ],
  columns: [
    { prop: 'username', label: '用户名', minWidth: 110, tooltip: true },
    { prop: 'realName', label: '真实姓名', minWidth: 90 },
    { prop: 'phone', label: '手机号', minWidth: 120 },
    { prop: 'email', label: '邮箱', minWidth: 160, tooltip: true },
    { prop: 'role', label: '角色', width: 90 },
    { prop: 'dept', label: '部门', minWidth: 140, tooltip: true },
    { prop: 'dataPermGroup', label: '数据权限组', minWidth: 130, tooltip: true },
    { prop: 'position', label: '岗位', width: 100 },
    { prop: 'supervisor', label: '上级主管', width: 100 },
    { prop: 'thirdPartyAuth', label: '第三方授权', slot: 'col-thirdPartyAuth', minWidth: 180 },
    { prop: 'status', label: '状态', slot: 'col-status', width: 80 },
    { prop: 'createdAt', label: '创建时间', width: 160, format: 'datetime' },
  ],
  formGroups: [],
  detailGroups: [],
  operationWidth: 260,
}

const crudRef = ref<InstanceType<typeof CrudPage>>()
const selectedUsers = ref<User[]>([])

// ===================== 新增/编辑 =====================
const formVisible = ref(false)
const formSubmitting = ref(false)
const editingId = ref<number | null>(null)
const formRef = ref<FormInstance>()
const formModel = reactive({
  username: '',
  realName: '',
  phone: '',
  email: '',
  password: '',
  role: '',
  dept: '',
  dataPermGroup: '',
  position: '',
  supervisor: '',
  thirdPartyAuth: [] as User['thirdPartyAuth'],
  status: 'enabled' as 'enabled' | 'disabled',
})

const formRules = reactive<FormRules>({
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }],
  email: [{ required: true, message: '请输入邮箱', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  dept: [{ required: true, message: '请选择部门', trigger: 'change' }],
})

function resetForm() {
  Object.assign(formModel, {
    username: '',
    realName: '',
    phone: '',
    email: '',
    password: '',
    role: '',
    dept: '',
    dataPermGroup: '',
    position: '',
    supervisor: '',
    thirdPartyAuth: [],
    status: 'enabled',
  })
}

function openCreateDialog() {
  editingId.value = null
  resetForm()
  formVisible.value = true
}

function openEditDialog(row: User) {
  editingId.value = row.id
  resetForm()
  Object.assign(formModel, row)
  formVisible.value = true
}

async function submitForm() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  formSubmitting.value = true
  try {
    if (editingId.value) {
      await userApi.update(editingId.value, { ...formModel })
      ElMessage.success('保存成功')
    } else {
      await userApi.create({ ...formModel })
      ElMessage.success('新增成功')
    }
    formVisible.value = false
    crudRef.value?.loadData()
  } finally {
    formSubmitting.value = false
  }
}

// ===================== 批量操作 =====================
const batchSubmitting = ref(false)

// 负责人交接
const batchTransferVisible = ref(false)
const batchTransferValue = ref('')

function openBatchTransferDialog() {
  batchTransferValue.value = ''
  batchTransferVisible.value = true
}

async function submitBatchTransfer() {
  if (!batchTransferValue.value) {
    ElMessage.warning('请选择新负责人')
    return
  }
  batchSubmitting.value = true
  try {
    for (const user of selectedUsers.value) {
      await userApi.update(user.id, { supervisor: batchTransferValue.value })
    }
    ElMessage.success(`已成功交接 ${selectedUsers.value.length} 位用户的负责人`)
    batchTransferVisible.value = false
    selectedUsers.value = []
    crudRef.value?.loadData()
  } finally {
    batchSubmitting.value = false
  }
}

// 调整部门
const batchChangeDeptVisible = ref(false)
const batchChangeDeptValue = ref('')

function openBatchChangeDeptDialog() {
  batchChangeDeptValue.value = ''
  batchChangeDeptVisible.value = true
}

async function submitBatchChangeDept() {
  if (!batchChangeDeptValue.value) {
    ElMessage.warning('请选择目标部门')
    return
  }
  batchSubmitting.value = true
  try {
    for (const user of selectedUsers.value) {
      await userApi.update(user.id, { dept: batchChangeDeptValue.value })
    }
    ElMessage.success(`已成功调整 ${selectedUsers.value.length} 位用户的部门`)
    batchChangeDeptVisible.value = false
    selectedUsers.value = []
    crudRef.value?.loadData()
  } finally {
    batchSubmitting.value = false
  }
}

// 分配角色
const batchAssignRoleVisible = ref(false)
const batchAssignRoleValue = ref('')

function openBatchAssignRoleDialog() {
  batchAssignRoleValue.value = ''
  batchAssignRoleVisible.value = true
}

async function submitBatchAssignRole() {
  if (!batchAssignRoleValue.value) {
    ElMessage.warning('请选择目标角色')
    return
  }
  batchSubmitting.value = true
  try {
    for (const user of selectedUsers.value) {
      await userApi.update(user.id, { role: batchAssignRoleValue.value })
    }
    ElMessage.success(`已成功分配 ${selectedUsers.value.length} 位用户的角色`)
    batchAssignRoleVisible.value = false
    selectedUsers.value = []
    crudRef.value?.loadData()
  } finally {
    batchSubmitting.value = false
  }
}

// 分配数据权限
const batchAssignDataPermVisible = ref(false)
const batchAssignDataPermValue = ref('')

function openBatchAssignDataPermDialog() {
  batchAssignDataPermValue.value = ''
  batchAssignDataPermVisible.value = true
}

async function submitBatchAssignDataPerm() {
  if (!batchAssignDataPermValue.value) {
    ElMessage.warning('请选择数据权限组')
    return
  }
  batchSubmitting.value = true
  try {
    for (const user of selectedUsers.value) {
      await userApi.update(user.id, { dataPermGroup: batchAssignDataPermValue.value })
    }
    ElMessage.success(`已成功分配 ${selectedUsers.value.length} 位用户的数据权限`)
    batchAssignDataPermVisible.value = false
    selectedUsers.value = []
    crudRef.value?.loadData()
  } finally {
    batchSubmitting.value = false
  }
}

// 批量启用
async function batchEnable() {
  for (const user of selectedUsers.value) {
    await userApi.update(user.id, { status: 'enabled' })
  }
  ElMessage.success(`已启用 ${selectedUsers.value.length} 位用户`)
  selectedUsers.value = []
  crudRef.value?.loadData()
}

// 批量停用
async function batchDisable() {
  for (const user of selectedUsers.value) {
    await userApi.update(user.id, { status: 'disabled' })
  }
  ElMessage.success(`已停用 ${selectedUsers.value.length} 位用户`)
  selectedUsers.value = []
  crudRef.value?.loadData()
}

// 批量授权领星
const batchAuthLinkVisible = ref(false)
const batchAuthLinkValue = ref('')

function openBatchAuthLinkDialog() {
  batchAuthLinkValue.value = ''
  batchAuthLinkVisible.value = true
}

async function submitBatchAuthLink() {
  if (!batchAuthLinkValue.value.trim()) {
    ElMessage.warning('请输入领星账号ID')
    return
  }
  batchSubmitting.value = true
  try {
    for (const user of selectedUsers.value) {
      const auths = [...(user.thirdPartyAuth ?? [])].filter((a) => a.platform !== '领星')
      auths.push({ platform: '领星', externalId: batchAuthLinkValue.value.trim() })
      await userApi.update(user.id, { thirdPartyAuth: auths } as Partial<User>)
    }
    ElMessage.success(`已为 ${selectedUsers.value.length} 位用户授权领星`)
    batchAuthLinkVisible.value = false
    selectedUsers.value = []
    crudRef.value?.loadData()
  } finally {
    batchSubmitting.value = false
  }
}

// 批量授权飞书
const batchAuthFeishuVisible = ref(false)
const batchAuthFeishuValue = ref('')

function openBatchAuthFeishuDialog() {
  batchAuthFeishuValue.value = ''
  batchAuthFeishuVisible.value = true
}

async function submitBatchAuthFeishu() {
  if (!batchAuthFeishuValue.value.trim()) {
    ElMessage.warning('请输入飞书 Open User ID')
    return
  }
  batchSubmitting.value = true
  try {
    for (const user of selectedUsers.value) {
      const auths = [...(user.thirdPartyAuth ?? [])].filter((a) => a.platform !== '飞书')
      auths.push({ platform: '飞书', externalId: batchAuthFeishuValue.value.trim() })
      await userApi.update(user.id, { thirdPartyAuth: auths } as Partial<User>)
    }
    ElMessage.success(`已为 ${selectedUsers.value.length} 位用户授权飞书`)
    batchAuthFeishuVisible.value = false
    selectedUsers.value = []
    crudRef.value?.loadData()
  } finally {
    batchSubmitting.value = false
  }
}

// ===================== 单条授权（保留） =====================
const linkAuthVisible = ref(false)
const linkAuthLoading = ref(false)
const linkAuthTarget = ref<User | null>(null)
const linkAuthForm = reactive({ externalId: '' })

function openAuthLink(row: User) {
  linkAuthTarget.value = row
  const existing = row.thirdPartyAuth?.find((a) => a.platform === '领星')
  linkAuthForm.externalId = existing?.externalId ?? ''
  linkAuthVisible.value = true
}

async function submitLinkAuth() {
  if (!linkAuthForm.externalId.trim()) {
    ElMessage.warning('请输入领星账号ID')
    return
  }
  linkAuthLoading.value = true
  try {
    const user = linkAuthTarget.value!
    const auths = [...(user.thirdPartyAuth ?? [])].filter((a) => a.platform !== '领星')
    auths.push({ platform: '领星', externalId: linkAuthForm.externalId.trim() })
    await userApi.update(user.id, { thirdPartyAuth: auths } as Partial<User>)
    ElMessage.success(`已为「${user.realName}」更新领星授权`)
    linkAuthVisible.value = false
    crudRef.value?.loadData()
  } finally {
    linkAuthLoading.value = false
  }
}

const feishuAuthVisible = ref(false)
const feishuAuthLoading = ref(false)
const feishuAuthTarget = ref<User | null>(null)
const feishuAuthForm = reactive({ externalId: '' })

function openAuthFeishu(row: User) {
  feishuAuthTarget.value = row
  const existing = row.thirdPartyAuth?.find((a) => a.platform === '飞书')
  feishuAuthForm.externalId = existing?.externalId ?? ''
  feishuAuthVisible.value = true
}

async function submitFeishuAuth() {
  if (!feishuAuthForm.externalId.trim()) {
    ElMessage.warning('请输入飞书用户ID')
    return
  }
  feishuAuthLoading.value = true
  try {
    const user = feishuAuthTarget.value!
    const auths = [...(user.thirdPartyAuth ?? [])].filter((a) => a.platform !== '飞书')
    auths.push({ platform: '飞书', externalId: feishuAuthForm.externalId.trim() })
    await userApi.update(user.id, { thirdPartyAuth: auths } as Partial<User>)
    ElMessage.success(`已为「${user.realName}」更新飞书授权`)
    feishuAuthVisible.value = false
    crudRef.value?.loadData()
  } finally {
    feishuAuthLoading.value = false
  }
}
</script>
