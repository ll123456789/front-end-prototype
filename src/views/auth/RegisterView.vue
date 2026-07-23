<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100">
    <div class="w-[400px] bg-white rounded-xl border border-gray-200 shadow-sm p-8">
      <div class="flex items-center gap-3 mb-8">
        <div class="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-white font-bold text-lg">
          M
        </div>
        <div>
          <h1 class="text-base font-semibold text-gray-900">注册账号</h1>
          <p class="text-xs text-gray-400">注册后需管理员审核开通</p>
        </div>
      </div>

      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <el-form-item label="账号" prop="username">
          <el-input v-model="form.username" placeholder="字母或数字，4-20 位" size="large" />
        </el-form-item>
        <el-form-item label="姓名" prop="realName">
          <el-input v-model="form.realName" placeholder="请输入真实姓名" size="large" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" placeholder="至少 6 位" size="large" show-password />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="form.confirmPassword" type="password" placeholder="再次输入密码" size="large" show-password />
        </el-form-item>
        <el-button type="primary" size="large" class="w-full !mt-2" :loading="loading" @click="handleRegister">
          注 册
        </el-button>
      </el-form>

      <div class="mt-4 text-xs text-center">
        <span class="text-gray-400">已有账号？</span>
        <router-link to="/login" class="text-blue-600 hover:text-blue-700">返回登录</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'

const router = useRouter()
const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive({
  username: '',
  realName: '',
  password: '',
  confirmPassword: '',
})

const rules: FormRules = {
  username: [
    { required: true, message: '请输入账号', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9]{4,20}$/, message: '账号为 4-20 位字母或数字', trigger: 'blur' },
  ],
  realName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少 6 位', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        if (value !== form.password) callback(new Error('两次输入的密码不一致'))
        else callback()
      },
      trigger: 'blur',
    },
  ],
}

async function handleRegister() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('注册申请已提交，请等待管理员审核（原型环境请直接使用 admin / 123456 登录）')
    router.push('/login')
  }, 500)
}
</script>
