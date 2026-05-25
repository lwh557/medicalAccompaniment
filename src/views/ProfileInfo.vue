<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const userInfo = ref({
  name: '张三',
  phone: '138****1234',
  email: 'zhangsan@example.com',
  address: '北京市朝阳区XX街道XX小区XX号楼XX单元XX室',
  idCard: '110***********1234'
})

const isEditing = ref(false)

const handleEdit = () => {
  isEditing.value = true
}

const handleSave = () => {
  isEditing.value = false
  ElMessage.success('个人信息更新成功')
}
</script>

<template>
  <div class="profile-info">
    <el-form :model="userInfo" label-width="120px" v-if="isEditing">
      <el-form-item label="姓名">
        <el-input v-model="userInfo.name" />
      </el-form-item>
      <el-form-item label="手机号">
        <el-input v-model="userInfo.phone" />
      </el-form-item>
      <el-form-item label="邮箱">
        <el-input v-model="userInfo.email" />
      </el-form-item>
      <el-form-item label="地址">
        <el-input v-model="userInfo.address" type="textarea" rows="3" />
      </el-form-item>
      <el-form-item label="身份证号">
        <el-input v-model="userInfo.idCard" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSave">保存</el-button>
        <el-button @click="isEditing = false">取消</el-button>
      </el-form-item>
    </el-form>
    
    <div class="info-display" v-else>
      <div class="info-item">
        <span class="label">姓名：</span>
        <span class="value">{{ userInfo.name }}</span>
      </div>
      <div class="info-item">
        <span class="label">手机号：</span>
        <span class="value">{{ userInfo.phone }}</span>
      </div>
      <div class="info-item">
        <span class="label">邮箱：</span>
        <span class="value">{{ userInfo.email }}</span>
      </div>
      <div class="info-item">
        <span class="label">地址：</span>
        <span class="value">{{ userInfo.address }}</span>
      </div>
      <div class="info-item">
        <span class="label">身份证号：</span>
        <span class="value">{{ userInfo.idCard }}</span>
      </div>
      <el-button type="primary" @click="handleEdit" style="margin-top: 20px">编辑信息</el-button>
    </div>
  </div>
</template>

<style scoped>
.profile-info {
  padding: 20px 0;
}

.info-display {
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

.el-form {
  margin-top: 20px;
}

.el-form-item {
  margin-bottom: 20px;
}
</style>