<script setup>
import { ref, onMounted, computed, reactive } from 'vue'
import { Search, Plus } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()

const currentUser = ref(null)
const isAdmin = computed(() => {
  return currentUser.value && currentUser.value.isAdmin === true
})

const handleAppointment = (nurse) => {
  router.push({
    path: '/home/appointment',
    query: {
      nurseId: nurse.id,
      nurseName: nurse.name
    }
  })
}

const nurses = ref([])
const searchQuery = ref('')
const filteredNurses = ref([])
const loading = ref(true)

// 分页相关
const currentPage = ref(1)
const pageSize = ref(6)
const total = ref(0)

// 排序相关
const sortBy = ref('rating') // 默认按评分排序
const sortOrder = ref('desc') // 默认降序

// 新增护工对话框
const addDialogVisible = ref(false)
const addForm = reactive({
  name: '',
  age: '',
  experience: '',
  rating: '',
  label: [],
  biography: ''
})
const addLoading = ref(false)
const addFormRef = ref(null)

// 表单验证规则
const rules = {
  name: [
    { required: true, message: '请输入护工姓名', trigger: 'blur' },
    { min: 2, max: 10, message: '姓名长度应在2-10个字符之间', trigger: 'blur' }
  ],
  age: [
    { required: true, message: '请输入年龄', trigger: 'blur' },
    { type: 'number', min: 18, max: 100, message: '年龄应在18-100岁之间', trigger: 'blur' }
  ],
  experience: [
    { required: true, message: '请输入工作经验', trigger: 'blur' },
    { min: 1, max: 50, message: '经验描述长度应在1-50个字符之间', trigger: 'blur' }
  ],
  rating: [
    { required: true, message: '请输入评分', trigger: 'blur' },
    { type: 'number', min: 0, max: 5, message: '评分应在0-5之间', trigger: 'blur' }
  ],
  label: [
    { required: true, message: '请至少选择一个服务标签', trigger: 'change' },
    { type: 'array', min: 1, message: '请至少选择一个服务标签', trigger: 'change' }
  ],
  biography: [
    { required: true, message: '请输入个人简介', trigger: 'blur' },
    { min: 10, max: 200, message: '简介长度应在10-200个字符之间', trigger: 'blur' }
  ]
}

// 获取当前用户信息
const loadUserInfo = () => {
  const userStr = localStorage.getItem('user')
  if (userStr) {
    currentUser.value = JSON.parse(userStr)
  }
}

const getNurses = async () => {
  try {
    loading.value = true
    const response = await axios.get('http://localhost:3001/api/nurses/list')
    
    if (response.data.success) {
      nurses.value = response.data.data.map(nurse => ({
        ...nurse,
        avatar: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20nurse%20portrait%2C%20friendly%20smile%2C%20medical%20uniform%2C%20realistic&image_size=square`
      }))
      filterNurses()
    } else {
      ElMessage.error(response.data.message || '获取护工列表失败')
    }
  } catch (error) {
    console.error('获取护工列表失败:', error)
    ElMessage.error('获取护工列表失败，请稍后再试')
  } finally {
    loading.value = false
  }
}

const filterNurses = () => {
  let filtered = nurses.value
  
  // 搜索过滤
  if (searchQuery.value) {
    filtered = filtered.filter(nurse => 
      nurse.name.includes(searchQuery.value) || 
      nurse.label.some(label => label.includes(searchQuery.value))
    )
  }
  
  // 排序
  filtered.sort((a, b) => {
    if (sortBy.value === 'rating') {
      return sortOrder.value === 'desc' ? b.rating - a.rating : a.rating - b.rating
    } else if (sortBy.value === 'age') {
      return sortOrder.value === 'desc' ? b.age - a.age : a.age - b.age
    } else if (sortBy.value === 'name') {
      return sortOrder.value === 'desc' ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name)
    }
    return 0
  })
  
  // 更新总数
  total.value = filtered.length
  
  // 分页
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  filteredNurses.value = filtered.slice(start, end)
}

// 分页变化处理
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  filterNurses()
}

const handleCurrentChange = (current) => {
  currentPage.value = current
  filterNurses()
}

// 排序变化处理
const handleSortChange = (val) => {
  sortBy.value = val
  sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  currentPage.value = 1
  filterNurses()
}

// 打开新增护工对话框
const openAddDialog = () => {
  addForm.name = ''
  addForm.age = ''
  addForm.experience = ''
  addForm.rating = ''
  addForm.label = []
  addForm.biography = ''
  addDialogVisible.value = true
}

// 提交新增护工
const submitAddNurse = async () => {
  if (!addFormRef.value) return
  
  addFormRef.value.validate(async (valid) => {
    if (valid) {
      addLoading.value = true
      try {
        const response = await axios.post('http://localhost:3001/api/nurses/add', {
          name: addForm.name,
          age: parseInt(addForm.age),
          experience: addForm.experience,
          rating: parseFloat(addForm.rating),
          label: addForm.label,
          biography: addForm.biography
        })
        
        if (response.data.success) {
          ElMessage.success('新增护工成功')
          addDialogVisible.value = false
          getNurses()
        } else {
          ElMessage.error(response.data.message || '新增护工失败')
        }
      } catch (error) {
        console.error('新增护工失败:', error)
        ElMessage.error('新增护工失败，请稍后再试')
      } finally {
        addLoading.value = false
      }
    } else {
      ElMessage.warning('请填写完整且有效的护工信息')
      return false
    }
  })
}

onMounted(() => {
  loadUserInfo()
  getNurses()
})
</script>

<template>
  <div class="nurses-container">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <h3>护工浏览</h3>
          <div class="header-actions">
            <el-button v-if="isAdmin" type="primary" @click="openAddDialog">
              <el-icon><Plus /></el-icon>
              新增护工
            </el-button>
            <el-select v-model="sortBy" @change="handleSortChange" placeholder="排序方式" style="width: 120px; margin-right: 10px">
              <el-option label="评分" value="rating" />
              <el-option label="年龄" value="age" />
              <el-option label="姓名" value="name" />
            </el-select>
            <el-input
              v-model="searchQuery"
              placeholder="搜索护工姓名或服务"
              clearable
              @input="filterNurses"
              style="width: 300px"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </div>
        </div>
      </template>
      
      <div v-loading="loading" class="nurses-list">
        <el-card
          v-for="nurse in filteredNurses"
          :key="nurse.id"
          shadow="hover"
          class="nurse-card"
        >
          <div class="nurse-info">
            <img :src="nurse.avatar" alt="护工头像" class="nurse-avatar" />
            <div class="nurse-details">
              <h4>{{ nurse.name }}</h4>
              <div class="nurse-meta">
                <span>年龄: {{ nurse.age }}岁</span>
                <span>经验: {{ nurse.experience }}</span>
                <span>评分: {{ nurse.rating }}</span>
              </div>
              <div class="nurse-services">
                <el-tag v-for="label in nurse.label" :key="label" size="small">
                  {{ label }}
                </el-tag>
              </div>
              <div class="nurse-biography">
                <p>{{ nurse.biography }}</p>
              </div>
              <div class="nurse-actions">
                <el-button v-if="!isAdmin" type="primary" size="small" @click="handleAppointment(nurse)">预约</el-button>
              </div>
            </div>
          </div>
        </el-card>
        
        <div v-if="!loading && filteredNurses.length === 0" class="empty-state">
          <el-empty description="暂无护工数据" />
        </div>
      </div>
      
      <!-- 分页组件 -->
      <div class="pagination" v-if="!loading && total > 0">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="currentPage"
          :page-sizes="[6, 12, 24]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
        />
      </div>
    </el-card>

    <!-- 新增护工对话框 -->
    <el-dialog v-model="addDialogVisible" title="新增护工" width="500px">
      <el-form ref="addFormRef" :model="addForm" :rules="rules" label-width="100px">
        <el-form-item label="姓名" prop="name">
          <el-input v-model="addForm.name" placeholder="请输入护工姓名" />
        </el-form-item>
        <el-form-item label="年龄" prop="age">
          <el-input-number v-model="addForm.age" :min="18" :max="100" placeholder="请输入年龄" style="width: 100%" />
        </el-form-item>
        <el-form-item label="经验" prop="experience">
          <el-input v-model="addForm.experience" placeholder="请输入工作经验，如：5年" />
        </el-form-item>
        <el-form-item label="评分" prop="rating">
          <el-input-number v-model="addForm.rating" :min="0" :max="5" :precision="1" :step="0.1" placeholder="请输入评分" style="width: 100%" />
        </el-form-item>
        <el-form-item label="标签" prop="label">
          <el-select v-model="addForm.label" multiple placeholder="请选择标签" style="width: 100%">
            <el-option label="老人护理" value="老人护理" />
            <el-option label="康复护理" value="康复护理" />
            <el-option label="术后护理" value="术后护理" />
            <el-option label="婴儿护理" value="婴儿护理" />
            <el-option label="慢性病护理" value="慢性病护理" />
            <el-option label="临终关怀" value="临终关怀" />
            <el-option label="精神护理" value="精神护理" />
          </el-select>
        </el-form-item>
        <el-form-item label="个人简介" prop="biography">
          <el-input v-model="addForm.biography" type="textarea" :rows="3" placeholder="请输入个人简介" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAddNurse" :loading="addLoading">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.nurses-container {
  margin: 0 auto;
  max-width: 1200px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.nurses-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.nurse-card {
  transition: all 0.3s ease;
}

.nurse-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.nurse-info {
  display: flex;
  gap: 20px;
}

.nurse-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
}

.nurse-details {
  flex: 1;
}

.nurse-meta {
  display: flex;
  gap: 20px;
  margin: 10px 0;
  color: #666;
  font-size: 14px;
}

.nurse-services {
  margin: 10px 0;
}

.nurse-biography {
  margin: 10px 0;
  font-size: 14px;
  line-height: 1.5;
  color: #666;
}

.nurse-actions {
  margin-top: 15px;
  display: flex;
  gap: 10px;
}

.empty-state {
  text-align: center;
  padding: 40px 0;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>