<script setup>
import { ref } from 'vue'

const orders = ref([
  {
    id: 1,
    nurseName: '张护工',
    serviceType: '老人护理',
    startDate: '2026-04-15 08:00',
    endDate: '2026-04-20 18:00',
    status: '待确认',
    amount: 2500
  },
  {
    id: 2,
    nurseName: '李护工',
    serviceType: '康复护理',
    startDate: '2026-04-10 09:00',
    endDate: '2026-04-14 17:00',
    status: '进行中',
    amount: 2000
  },
  {
    id: 3,
    nurseName: '王护工',
    serviceType: '术后护理',
    startDate: '2026-04-01 08:00',
    endDate: '2026-04-07 18:00',
    status: '已完成',
    amount: 3000
  }
])

const statusOptions = [
  { value: '', label: '全部' },
  { value: '待确认', label: '待确认' },
  { value: '进行中', label: '进行中' },
  { value: '已完成', label: '已完成' },
  { value: '已取消', label: '已取消' }
]

const filterStatus = ref('')

const getStatusColor = (status) => {
  switch (status) {
    case '待确认': return 'warning'
    case '进行中': return 'primary'
    case '已完成': return 'success'
    case '已取消': return 'danger'
    default: return 'info'
  }
}
</script>

<template>
  <div class="my-orders">
    <div class="filter-bar">
      <el-select v-model="filterStatus" placeholder="按状态筛选">
        <el-option 
          v-for="option in statusOptions" 
          :key="option.value" 
          :label="option.label" 
          :value="option.value"
        ></el-option>
      </el-select>
    </div>
    
    <el-table :data="orders" style="width: 100%">
      <el-table-column prop="id" label="订单号" width="120" />
      <el-table-column prop="nurseName" label="护工姓名" />
      <el-table-column prop="serviceType" label="服务类型" />
      <el-table-column prop="startDate" label="开始时间" />
      <el-table-column prop="endDate" label="结束时间" />
      <el-table-column prop="status" label="状态">
        <template #default="scope">
          <el-tag :type="getStatusColor(scope.row.status)">
            {{ scope.row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="amount" label="金额" width="100">
        <template #default="scope">
          ¥{{ scope.row.amount }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180">
        <template #default="scope">
          <el-button size="small">查看详情</el-button>
          <el-button size="small" type="danger" v-if="scope.row.status === '待确认'">
            取消订单
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<style scoped>
.my-orders {
  padding: 20px 0;
}

.filter-bar {
  margin-bottom: 20px;
}
</style>