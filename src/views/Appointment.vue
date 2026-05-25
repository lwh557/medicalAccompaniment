<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const route = useRoute()

const appointmentForm = ref({
  nurseId: '',
  startDate: '',
  endDate: '',
  patientName: '',
  patientAge: '',
  patientCondition: '',
  address: ''
})

const loading = ref(false)
const nurses = ref([])
const currentUser = ref(null)

// 加载护工列表
const loadNurses = async () => {
  try {
    const response = await axios.get('http://localhost:3001/api/nurses/list')
    if (response.data.success) {
      nurses.value = response.data.data
    } else {
      ElMessage.error('获取护工列表失败')
    }
  } catch (error) {
    console.error('获取护工列表失败:', error)
    ElMessage.error('获取护工列表失败，请稍后再试')
  }
}

// 加载当前用户信息
const loadCurrentUser = () => {
  const userStr = localStorage.getItem('user')
  if (userStr) {
    currentUser.value = JSON.parse(userStr)
    appointmentForm.value.patientName = currentUser.value.name
  }
}

// 组件挂载时加载护工列表和用户信息
onMounted(() => {
  loadCurrentUser()
  loadNurses()
  
  // 检查路由参数，从护工浏览页面跳转过来时设置护工信息
  const nurseId = route.query.nurseId
  const nurseName = route.query.nurseName
  if (nurseId) {
    appointmentForm.value.nurseId = nurseId.toString()
  }
})

const handleSubmit = async () => {
  // 验证表单
  if (!appointmentForm.value.nurseId || !appointmentForm.value.startDate || 
      !appointmentForm.value.endDate || !appointmentForm.value.patientName || 
      !appointmentForm.value.patientAge || !appointmentForm.value.address) {
    ElMessage.warning('请填写完整的预约信息')
    return
  }
  
  // 检查用户是否登录
  const userStr = localStorage.getItem('user')
  if (!userStr) {
    ElMessage.warning('请先登录')
    return
  }
  
  const user = JSON.parse(userStr)
  loading.value = true
  
  try {
    const response = await axios.post('http://localhost:3001/api/orders/create', {
      userId: user.id,
      nurseId: appointmentForm.value.nurseId,
      startDate: appointmentForm.value.startDate,
      endDate: appointmentForm.value.endDate,
      patientName: appointmentForm.value.patientName,
      patientAge: appointmentForm.value.patientAge,
      patientCondition: appointmentForm.value.patientCondition,
      address: appointmentForm.value.address
    })
    
    if (response.data.success) {
      ElMessage.success('预约提交成功')
      // 重置表单
      appointmentForm.value = {
        nurseId: '',
        serviceType: '',
        startDate: '',
        endDate: '',
        patientName: '',
        patientAge: '',
        patientCondition: '',
        address: ''
      }
    } else {
      ElMessage.error(response.data.message || '预约提交失败')
    }
  } catch (error) {
    console.error('预约提交失败:', error)
    ElMessage.error('预约提交失败，请稍后再试')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="appointment-container">
    <el-card shadow="hover">
      <template #header>
        <h3>陪护预约</h3>
      </template>
      
      <el-form :model="appointmentForm" label-width="120px">
        <el-form-item label="选择护工">
          <el-select v-model="appointmentForm.nurseId" placeholder="请选择护工">
            <el-option 
              v-for="nurse in nurses" 
              :key="nurse.id" 
              :label="nurse.name" 
              :value="nurse.id.toString()"
            ></el-option>
          </el-select>
        </el-form-item>
        
        <el-form-item label="患者姓名">
          <el-input v-model="appointmentForm.patientName" placeholder="患者姓名" readonly />
        </el-form-item>
        
        <el-form-item label="服务开始时间">
          <el-date-picker
            v-model="appointmentForm.startDate"
            type="datetime"
            placeholder="选择开始时间"
            format="YYYY-MM-DD HH:mm"
            value-format="YYYY-MM-DDTHH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="服务结束时间">
          <el-date-picker
            v-model="appointmentForm.endDate"
            type="datetime"
            placeholder="选择结束时间"
            format="YYYY-MM-DD HH:mm"
            value-format="YYYY-MM-DDTHH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>
        
        
        
        <el-form-item label="患者年龄">
          <el-input v-model="appointmentForm.patientAge" type="number" placeholder="请输入患者年龄" />
        </el-form-item>
        
        <el-form-item label="患者状况">
          <el-input
            v-model="appointmentForm.patientCondition"
            type="textarea"
            placeholder="请描述患者状况"
            rows="3"
          />
        </el-form-item>
        
        <el-form-item label="服务地址">
          <el-input
            v-model="appointmentForm.address"
            type="textarea"
            placeholder="请输入服务地址"
            rows="2"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="loading">提交预约</el-button>
          <el-button>取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.appointment-container {
  max-width: 800px;
  margin: 0 auto;
}

.el-form {
  margin-top: 20px;
}

.el-form-item {
  margin-bottom: 20px;
}
</style>