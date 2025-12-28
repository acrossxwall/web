<template>
  <div class="app-container">
    <el-row :gutter="20" class="stats-row">
      <el-col :span="4" v-for="card in statsCards" :key="card.title">
        <el-card class="stat-card" shadow="hover">
          <div class="card-header">
            <el-icon :size="28" :color="card.color">
              <component :is="card.icon" />
            </el-icon>
            <span class="card-title">{{ card.title }}</span>
          </div>
          <div class="stat-value" :style="{ color: card.color }">{{ card.value }}</div>
        </el-card>
      </el-col>
    </el-row>
    <el-card class="table-card" shadow="never">
      <!-- 查询条件表单 -->
      <el-form :inline="true" :model="queryParams" ref="queryRef" class="search-form">
        <el-form-item label="任务ID">
          <el-input v-model="queryParams.id" placeholder="任务ID" clearable />
        </el-form-item>
        <el-form-item label="任务名称">
          <el-input v-model="queryParams.taskName" placeholder="任务名称" clearable />
        </el-form-item>
        <el-form-item label="模板ID">
          <el-input v-model="queryParams.callTemplateId" placeholder="模板ID" clearable />
        </el-form-item>
        <el-form-item label="模板名称">
          <el-input v-model="queryParams.templateName" placeholder="模板名称" clearable />
        </el-form-item>
        <el-form-item label="创建时间">
          <el-date-picker v-model="queryParams.createTime" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" />
        </el-form-item>
        <el-form-item label="任务状态">
          <el-select v-model="queryParams.callStatus" placeholder="请选择" style="width: 150px">
            <el-option label="全部"  />
            <el-option label="未开始" value="0" />
            <el-option label="进行中" value="1" />
            <el-option label="暂停中" value="2" />
            <el-option label="已暂停" value="3" />
            <el-option label="已完成" value="4" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
      <!-- 表格 -->
      <el-table v-loading="loading" :data="taskList" style="width: 100%">
        <el-table-column prop="id" label="任务ID" />
        <el-table-column prop="taskName" label="任务名称" />
        <el-table-column prop="callTemplateId" label="模板ID" />
        <el-table-column prop="templateName" label="模板名称" />
        <el-table-column prop="createTime" label="创建时间" />
        <el-table-column prop="callStatus" label="拨打状态" />
        <el-table-column prop="todayCustomers" label="已导入" />
        <el-table-column prop="todayCalled" label="已拨打" />
        <el-table-column prop="todayConnect" label="接通" />
        <el-table-column prop="rate" label="接通率" />
      </el-table>
      <!-- 分页 -->
      <pagination
        class="pagination"
        v-show="total > 0"
        :total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="getList"
      />
    </el-card>
  </div>
</template>

<script setup name="TaskMonitor">
import { ref } from 'vue'
import { Document, UploadFilled, Phone, PhoneFilled, CircleCheckFilled, PieChart } from '@element-plus/icons-vue'
import { listTask  } from '@/api/call/task'
const { proxy } = getCurrentInstance()
const runningTasks = ref(5)
const importedData = ref(1200)
const calledData = ref(400)
const pendingCalls = ref(importedData.value=calledData.value)
const connectedData = ref(250)
const connectionRate = ref(((connectedData.value / calledData.value) * 100).toFixed(2))
const loading = ref(true)
const total = ref(0)
const taskList = ref([])
// 查询参数
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  taskName: undefined,
  status: undefined,
  priority: undefined,
  dateRange: []
})
const statsCards = [
  { title: '任务运行', value: runningTasks.value, icon: Document, color: '#409EFF' },
  { title: '已导入数据', value: importedData.value, icon: UploadFilled, color: '#67C23A' },
  { title: '待拨打数据', value: pendingCalls.value, icon: Phone, color: '#E6A23C' },
  { title: '已拨打数据', value: calledData.value, icon: PhoneFilled, color: '#909399' },
  { title: '接通数据', value: connectedData.value, icon: CircleCheckFilled, color: '#13C2C2' },
  { title: '接通率', value: connectionRate.value + '%', icon: PieChart, color: '#F56C6C' },
]

// 查询和重置
function handleSearch() {
  queryParams.pageNum = 1
  getList()
}
function handleReset() {
  proxy.resetForm("queryRef")
  handleSearch()
}
// 获取任务列表
function getList() {
  loading.value = true
  listTask(queryParams).then(response => {
    response = response.data
    taskList.value = response.rows
    total.value = response.total
    loading.value = false
  }).catch(err => {
    taskList.value = []
    total.value = 0
    loading.value = false
  })
}
</script>

<style scoped>
.page-title {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 24px;
  color: #303133;
}
.stats-row {
  margin-bottom: 32px;
}
.stat-card {
  border-radius: 12px;
  min-height: 120px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.card-title {
  font-size: 1.1em;
  font-weight: 500;
}
.stat-value {
  font-size: 2.2em;
  font-weight: bold;
  margin-top: 4px;
}
.table-card {
  margin-top: 16px;
  border-radius: 12px;
  padding: 16px;
}
.table-title {
  font-size: 1.2em;
  font-weight: 600;
  margin-bottom: 12px;
  color: #409EFF;
}
.search-form {
  margin-bottom: 18px;
}
.pagination {
  margin-top: 18px;
  text-align: right;
}
</style>