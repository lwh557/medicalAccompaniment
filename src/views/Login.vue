<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const router = useRouter()
const activeTab = ref('login') // 'login' 或 'register'
const isAdminLogin = ref(false) // 是否为管理员登录

// 登录表单
const loginForm = ref({
  username: '',
  password: ''
})

// 管理员登录表单
const adminLoginForm = ref({
  name: '',
  password: ''
})

// 注册表单
const registerForm = ref({
  username: '',
  password: '',
  name: '',
  phone: '',
  address: ''
})

const loading = ref(false)

// 登录处理
const handleLogin = async () => {
  if (!loginForm.value.username || !loginForm.value.password) {
    ElMessage.warning('请输入用户名和密码')
    return
  }
  
  loading.value = true
  try {
    const response = await axios.post('http://localhost:3001/api/user/login', {
      username: loginForm.value.username,
      password: loginForm.value.password
    })
    
    if (response.data.success) {
      ElMessage.success('登录成功')
      // 存储用户信息到localStorage
      localStorage.setItem('user', JSON.stringify(response.data.data))
      router.push('/home')
    } else {
      ElMessage.error(response.data.message || '登录失败')
    }
  } catch (error) {
    console.error('登录失败:', error)
    ElMessage.error('登录失败，请稍后再试')
  } finally {
    loading.value = false
  }
}

// 管理员登录处理
const handleAdminLogin = async () => {
  if (!adminLoginForm.value.name || !adminLoginForm.value.password) {
    ElMessage.warning('请输入用户名和密码')
    return
  }
  
  loading.value = true
  try {
    const response = await axios.post('http://localhost:3001/api/user/admin/login', {
      name: adminLoginForm.value.name,
      password: adminLoginForm.value.password
    })
    
    if (response.data.success) {
      ElMessage.success('管理员登录成功')
      // 存储管理员信息到localStorage
      localStorage.setItem('user', JSON.stringify(response.data.data))
      // 跳转到管理后台（这里暂时跳转到首页，后续可以添加管理后台路由）
      router.push('/home')
    } else {
      ElMessage.error(response.data.message || '登录失败')
    }
  } catch (error) {
    console.error('管理员登录失败:', error)
    ElMessage.error('登录失败，请稍后再试')
  } finally {
    loading.value = false
  }
}

// 注册处理
const handleRegister = async () => {
  if (!registerForm.value.username || !registerForm.value.password || 
      !registerForm.value.name || !registerForm.value.phone || !registerForm.value.address) {
    ElMessage.warning('请填写完整的注册信息，地址不能为空')
    return
  }
  
  loading.value = true
  try {
    const response = await axios.post('http://localhost:3001/api/user/register', registerForm.value)
    
    if (response.data.success) {
      ElMessage.success('注册成功，请登录')
      activeTab.value = 'login'
    } else {
      ElMessage.error(response.data.message || '注册失败')
    }
  } catch (error) {
    console.error('注册失败:', error)
    ElMessage.error('注册失败，请稍后再试')
  } finally {
    loading.value = false
  }
}

// 切换到管理员登录
const switchToAdminLogin = () => {
  isAdminLogin.value = true
}

// 切换到用户登录
const switchToUserLogin = () => {
  isAdminLogin.value = false
}
</script>

<template>
  <div class="login-container">
    <div class="login-form">
      <h2>医疗陪护系统</h2>
      
      <!-- 管理员登录界面 -->
      <div v-if="isAdminLogin" class="admin-login">
        <h3>管理员登录</h3>
        <el-form :model="adminLoginForm" label-width="80px">
          <el-form-item label="用户名">
            <el-input v-model="adminLoginForm.name" placeholder="请输入管理员用户名" />
          </el-form-item>
          <el-form-item label="密码">
            <el-input v-model="adminLoginForm.password" type="password" placeholder="请输入密码" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleAdminLogin" :loading="loading" style="width: 100%">
              登录
            </el-button>
          </el-form-item>
        </el-form>
        <div class="login-switch">
          <span @click="switchToUserLogin" class="switch-link">返回用户登录</span>
        </div>
      </div>
      
      <!-- 用户登录界面 -->
      <div v-else class="user-login">
        <el-tabs v-model="activeTab" class="login-tabs">
          <el-tab-pane label="登录" name="login">
            <el-form :model="loginForm" label-width="80px">
              <el-form-item label="用户名">
                <el-input v-model="loginForm.username" placeholder="请输入用户名" />
              </el-form-item>
              <el-form-item label="密码">
                <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleLogin" :loading="loading" style="width: 100%">
                  登录
                </el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
          
          <el-tab-pane label="注册" name="register">
            <el-form :model="registerForm" label-width="80px">
              <el-form-item label="用户名">
                <el-input v-model="registerForm.username" placeholder="请输入用户名" />
              </el-form-item>
              <el-form-item label="密码">
                <el-input v-model="registerForm.password" type="password" placeholder="请输入密码" />
              </el-form-item>
              <el-form-item label="姓名">
                <el-input v-model="registerForm.name" placeholder="请输入姓名" />
              </el-form-item>
              <el-form-item label="手机号">
                <el-input v-model="registerForm.phone" placeholder="请输入手机号" />
              </el-form-item>
              <el-form-item label="地址">
                <el-input v-model="registerForm.address" placeholder="请输入地址" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleRegister" :loading="loading" style="width: 100%">
                  注册
                </el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
        </el-tabs>
        <div class="login-switch">
          <span @click="switchToAdminLogin" class="switch-link">管理员登录</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f5f7fa;
}

.login-form {
  width: 400px;
  padding: 30px;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.login-form h2 {
  text-align: center;
  margin-bottom: 24px;
  color: #409EFF;
}

.el-form-item {
  margin-bottom: 15px;
}

.login-tabs {
  margin-top: 20px;
}

.login-switch {
  margin-top: 20px;
  text-align: center;
}

.switch-link {
  color: #409EFF;
  cursor: pointer;
  font-size: 14px;
}

.switch-link:hover {
  text-decoration: underline;
}

.admin-login h3 {
  text-align: center;
  margin-bottom: 20px;
  color: #333;
}
</style>