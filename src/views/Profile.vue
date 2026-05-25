<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const handleLogout = () => {
  // 清除localStorage中的用户信息
  localStorage.removeItem('user')
  // 跳转到登录页面
  router.push('/login')
}

const userInfo = ref({
  username: '',
  name: '',
  phone: '',
  address: ''
})

onMounted(() => {
  // 从localStorage获取当前登录用户的信息
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}')
  userInfo.value = {
    username: currentUser.username || '',
    name: currentUser.name || '',
    phone: currentUser.phone || '',
    address: currentUser.address || ''
  }
})
</script>

<template>
  <div class="profile-container">
    <el-card shadow="hover">
      <template #header>
        <h3>个人中心</h3>
      </template>
      
      <div class="profile-info">
        <div class="info-item">
          <span class="label">用户名：</span>
          <span class="value">{{ userInfo.username }}</span>
        </div>
        <div class="info-item">
          <span class="label">姓名：</span>
          <span class="value">{{ userInfo.name }}</span>
        </div>
        <div class="info-item">
          <span class="label">手机号：</span>
          <span class="value">{{ userInfo.phone }}</span>
        </div>
        <div class="info-item">
          <span class="label">地址：</span>
          <span class="value">{{ userInfo.address }}</span>
        </div>
        <div class="logout-button">
          <el-button type="danger" @click="handleLogout">退出登录</el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.profile-container {
  max-width: 800px;
  margin: 0 auto;
}

.profile-info {
  padding: 20px 0;
  line-height: 2.5;
}

.info-item {
  display: flex;
  margin-bottom: 15px;
}

.label {
  width: 120px;
  font-weight: bold;
  color: #666;
}

.value {
  flex: 1;
}

.logout-button {
  margin-top: 30px;
  text-align: center;
}
</style>