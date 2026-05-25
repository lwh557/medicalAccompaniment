<script setup>
import { ref, watch, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowDown, SwitchButton } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const activeIndex = ref(route.path)

const currentUser = ref(null)

const isAdmin = computed(() => {
  return currentUser.value && currentUser.value.isAdmin === true
})

const handleSelect = (key, keyPath) => {
  router.push(key)
}

// 监听路由变化，更新激活状态
watch(() => route.path, (newPath) => {
  activeIndex.value = newPath
})

// 从localStorage获取当前用户信息
const loadUserInfo = () => {
  const userStr = localStorage.getItem('user')
  if (userStr) {
    currentUser.value = JSON.parse(userStr)
  }
}

// 退出登录
const handleLogout = () => {
  localStorage.removeItem('user')
  currentUser.value = null
  router.push('/login')
}

// 页面加载时根据用户类型重定向
onMounted(() => {
  loadUserInfo()
  // 只有在默认路径时才重定向
  if (route.path === '/home' && currentUser.value) {
    if (isAdmin.value) {
      router.replace('/home/nurses')
    }
  }
})
</script>

<template>
  <el-container>
    <el-header height="60px">
      <div class="header-content">
        <el-menu
          :default-active="activeIndex"
          class="el-menu-demo"
          mode="horizontal"
          @select="handleSelect"
          background-color="#ffffff"
          text-color="#333"
          active-text-color="#409EFF"
        >
          <!-- 用户导航菜单 -->
          <template v-if="!isAdmin">
            <el-menu-item index="/home">首页</el-menu-item>
            <el-menu-item index="/home/nurses">护工浏览</el-menu-item>
            <el-menu-item index="/home/appointment">陪护预约</el-menu-item>
            <el-menu-item index="/home/orders">我的订单</el-menu-item>
            <el-menu-item index="/home/profile">个人中心</el-menu-item>
          </template>
          
          <!-- 管理员导航菜单 -->
          <template v-else>
            <el-menu-item index="/home/nurses">护工浏览</el-menu-item>
            <el-menu-item index="/home/orders">订单管理</el-menu-item>
          </template>
        </el-menu>
        <div class="header-actions">
          <div v-if="currentUser" class="user-info">
            <el-dropdown>
              <span class="user-name">
                {{ currentUser.name || currentUser.username || '用户' }}
                <el-icon class="el-icon--right"><arrow-down /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="handleLogout">
                    <el-icon><switch-button /></el-icon>
                    退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </div>
    </el-header>
    <el-main>
      <router-view />
    </el-main>
  </el-container>
</template>

<style scoped>
.el-container {
  min-height: 100vh;
}

.el-header {
  padding: 0 20px;
  display: flex;
  align-items: center;
}

.header-content {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.el-menu {
  flex: 1;
}

.header-actions {
  margin-left: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-info {
  display: flex;
  align-items: center;
}

.user-name {
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.user-name:hover {
  background-color: #f5f7fa;
}

.el-icon--right {
  margin-left: 5px;
}
</style>