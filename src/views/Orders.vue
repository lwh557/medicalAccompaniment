<script setup>
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'

const orders = ref([])
const loading = ref(false)
const detailDialogVisible = ref(false)
const currentOrder = ref({})
const currentUser = ref(null)

const isAdmin = computed(() => {
  return currentUser.value && currentUser.value.isAdmin === true
})

const getStatusColor = (status) => {
  switch (status) {
    case '待确认': return 'warning'
    case '进行中': return 'primary'
    case '已完成': return 'success'
    case '已取消': return 'danger'
    default: return 'info'
  }
}

const formatDateTime = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

const showDetail = (order) => {
  currentOrder.value = order
  detailDialogVisible.value = true
}

// 取消订单
const cancelOrder = async (order) => {
  try {
    const response = await axios.post(`http://localhost:3001/api/orders/cancel/${order.id}`)
    if (response.data.success) {
      ElMessage.success('订单已取消')
      loadOrders()
    } else {
      ElMessage.error(response.data.message || '取消订单失败')
    }
  } catch (error) {
    console.error('取消订单失败:', error)
    ElMessage.error('取消订单失败，请稍后再试')
  }
}

// 标记为已完成
const markAsCompleted = async (order) => {
  try {
    // 显示确认对话框
    await ElMessageBox.confirm(
      `确定要将订单 ${order.id} 标记为已完成吗？`,
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // 确认后执行标记操作
    const response = await axios.post(`http://localhost:3001/api/orders/complete/${order.id}`)
    if (response.data.success) {
      ElMessage.success('订单已标记为完成')
      loadOrders()
    } else {
      ElMessage.error(response.data.message || '标记订单完成失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('标记订单完成失败:', error)
      ElMessage.error('标记订单完成失败，请稍后再试')
    }
  }
}

// 加载订单数据
const loadOrders = async () => {
  const userStr = localStorage.getItem('user')
  if (!userStr) {
    ElMessage.warning('请先登录')
    return
  }
  
  const user = JSON.parse(userStr)
  currentUser.value = user
  loading.value = true
  
  try {
    let response
    if (isAdmin.value) {
      response = await axios.get('http://localhost:3001/api/orders/all')
    } else {
      response = await axios.get(`http://localhost:3001/api/orders/user/${user.id}`)
    }
    
    if (response.data.success) {
      orders.value = response.data.data
    } else {
      ElMessage.error(response.data.message || '获取订单失败')
    }
  } catch (error) {
    console.error('获取订单失败:', error)
    ElMessage.error('获取订单失败，请稍后再试')
  } finally {
    loading.value = false
  }
}

// 组件挂载时加载订单
onMounted(() => {
  loadOrders()
})
</script>

<template>
  <div class="orders-container">
    <el-card shadow="hover">
      <template #header>
        <h3>{{ isAdmin ? '订单管理' : '我的订单' }}</h3>
      </template>
      
      <el-table :data="orders" style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="订单号" width="80" />
        <el-table-column v-if="isAdmin" prop="userName" label="用户名" width="120" />
        <el-table-column v-if="isAdmin" prop="userPhone" label="用户电话" width="120" />
        <el-table-column prop="nurseName" label="护工姓名" width="100" />
        <el-table-column prop="startDate" label="开始时间" width="160">
          <template #default="scope">
            {{ formatDateTime(scope.row.startDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="endDate" label="结束时间" width="160">
          <template #default="scope">
            {{ formatDateTime(scope.row.endDate) }}
          </template>
        </el-table-column>
        <el-table-column v-if="!isAdmin" prop="patientName" label="患者姓名" width="100" />
        <el-table-column v-if="!isAdmin" prop="patientAge" label="患者年龄" width="80" />
        <el-table-column v-if="!isAdmin" prop="patientCondition" label="患者状况" width="120" />
        <el-table-column v-if="!isAdmin" prop="address" label="服务地址" min-width="150" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusColor(scope.row.status)">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280">
          <template #default="scope">
            <el-button size="small" @click="showDetail(scope.row)">查看详情</el-button>
            <el-button size="small" type="danger" v-if="scope.row.status === '待确认' && !isAdmin" @click="cancelOrder(scope.row)">
              取消订单
            </el-button>
            <el-button size="small" type="success" v-if="isAdmin && scope.row.status !== '已完成' && scope.row.status !== '已取消'" @click="markAsCompleted(scope.row)">
              标记为已完成
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="detailDialogVisible" title="订单详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="订单号">
          {{ currentOrder.id }}
        </el-descriptions-item>
        <el-descriptions-item label="护工姓名">
          {{ currentOrder.nurseName }}
        </el-descriptions-item>
        <el-descriptions-item label="开始时间">
          {{ formatDateTime(currentOrder.startDate) }}
        </el-descriptions-item>
        <el-descriptions-item label="结束时间">
          {{ formatDateTime(currentOrder.endDate) }}
        </el-descriptions-item>
        <el-descriptions-item label="患者姓名">
          {{ currentOrder.patientName }}
        </el-descriptions-item>
        <el-descriptions-item label="患者年龄">
          {{ currentOrder.patientAge }}
        </el-descriptions-item>
        <el-descriptions-item label="患者状况" :span="2">
          {{ currentOrder.patientCondition }}
        </el-descriptions-item>
        <el-descriptions-item label="服务地址" :span="2">
          {{ currentOrder.address }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusColor(currentOrder.status)">
            {{ currentOrder.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item v-if="isAdmin" label="用户姓名">
          {{ currentOrder.userName }}
        </el-descriptions-item>
        <el-descriptions-item v-if="isAdmin" label="用户电话">
          {{ currentOrder.userPhone }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.orders-container {
  max-width: 1200px;
  margin: 0 auto;
}
</style>