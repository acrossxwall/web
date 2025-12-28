<template>
    <div class="app-container">
      <!-- 监控面板 -->
      <TaskMonitor v-if="taskMonitorOpen" ref="taskMonitorRef" />
      <!-- 搜索表单 -->
      <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch">
        <el-form-item label="任务名称" prop="taskName">
          <el-input
            v-model="queryParams.taskName"
            placeholder="请输入任务名称"
            clearable
            style="width: 200px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="任务编号" prop="id">
          <el-input
            v-model="queryParams.id"
            placeholder="请输入任务编号"
            clearable
            style="width: 200px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="任务状态" prop="status">
          <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 120px">
            <el-option
              v-for="dict in task_status"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="线路" prop="lineId">
          <el-select v-model="queryParams.lineId" placeholder="请选择线路" clearable style="width: 120px">
            <el-option
              v-for="item in lineInfoList"
              :key="item.lineId"
              :label="item.lineName"
              :value="item.lineId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围" prop="dateRange">
          <el-date-picker
            v-model="queryParams.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
  
      <!-- 操作按钮 -->
      <el-row :gutter="10" class="mb8">
        <el-col :span="1.5">
          <el-button
            type="primary"
            plain
            icon="Plus"
            @click="handleAdd"
            v-hasPermi="['call:task:add']"
          >新建任务</el-button>
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="success"
            plain
            icon="Upload"
            @click="handleImport"
            v-hasPermi="['call:task:import']"
          >导入客户</el-button>
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="danger"
            plain
            icon="Delete"
            :disabled="multiple"
            @click="handleDelete"
            v-hasPermi="['call:task:remove']"
          >删除</el-button>
        </el-col>
      </el-row>
  
      <!-- 任务列表表格 -->
      <el-table v-loading="loading" :data="taskList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="任务编号" width="80" align="center" prop="id" />
        <el-table-column label="任务名称" align="left" prop="taskName" :show-overflow-tooltip="true" />
        <el-table-column label="话术模板" align="left" prop="templateName" :show-overflow-tooltip="true" />
        <el-table-column label="任务状态" align="center" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="拨打状态" align="center" width="100">
          <template #default="scope">
              {{ getCallStatusText(scope.row.callStatus) }}
          </template>
        </el-table-column>
        <el-table-column label="总导入" align="center" prop="totalCustomers" width="80"/>
        <el-table-column label="总拨打" align="center" prop="calledCustomers" width="80"/>
        <el-table-column label="总接通" align="center" prop="connectCount" width="80"/>
        <el-table-column label="今日导入" align="center" prop="todayCustomers" width="80"/>
        <el-table-column label="今日拨打" align="center" prop="todayCalled" width="80"/>
        <el-table-column label="今日接通" align="center" prop="todayConnect" width="80"/>
        <el-table-column label="创建时间" align="center" width="160" prop="createTime" />
        <el-table-column label="操作" align="center" width="200" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-button link type="primary" icon="View" @click="handleView(scope.row)" v-hasPermi="['call:task:query']">查看</el-button>
            <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['call:task:edit']">编辑</el-button>
            <el-button 
              v-if="scope.row.status === 0" 
              link type="success" 
              icon="VideoPlay" 
              @click="handleStart(scope.row)" 
              v-hasPermi="['call:task:start']"
            >启动</el-button>
            <el-button 
              v-if="scope.row.status === 1" 
              link type="warning" 
              icon="VideoPause" 
              @click="handlePause(scope.row)" 
              v-hasPermi="['call:task:pause']"
            >暂停</el-button>
            <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['call:task:remove']">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
  
      <!-- 分页 -->
      <pagination
        v-show="total > 0"
        :total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="getList"
      />
      <!-- 集成任务表单 -->
      <TaskForm ref="taskFormRef" :readonly="viewTask" :title="addTaskTitle"  :form-data="form" :open="addTaskOpen" @refresh="addTaskSubmit" @cancel="addTaskCancel" />
      
      <!-- 集成客户导入 -->
      <CustomerImport   ref="customerImportRef" :open="customerImportOpen" @cancel="cancelImport" @refresh="importCustomerSubmit" />
    </div>
  </template>
  
  <script setup name="CallTask">
  import { ref, reactive, onMounted } from 'vue'
  import { listTask, getTask, delTask, startTask, pauseTask } from '@/api/call/task'
  import TaskMonitor from './components/TaskMonitor.vue'
  import TaskForm from './components/TaskForm.vue'
  import CustomerImport from './components/CustomerImport.vue'
  import {getLineInfo} from '@/api/call/line'
  const { proxy } = getCurrentInstance()
  
  // 响应式数据
  const loading = ref(true)
  const showSearch = ref(true)
  const ids = ref([])
  const single = ref(true)
  const multiple = ref(true)
  const total = ref(0)
  const taskList = ref([])
  const addTaskTitle = ref('新建任务')
  const addTaskOpen = ref(false)
  const customerImportOpen = ref(false)
  const customerImportRef = ref(null)
  const taskMonitorRef = ref(null)
  const viewTask = ref(false)
  const taskMonitorOpen = ref(false)
  const lineInfoList = ref([])
  // 查询参数
  const queryParams = reactive({
    pageNum: 1,
    pageSize: 10,
    taskName: undefined,
    status: undefined,
    priority: undefined,
    dateRange: []
  })
  
  // 表单数据
  const form = reactive({})
  
  // 任务状态字典
  const task_status = ref([
    { value: 0, label: '待启动' },
    { value: 1, label: '运行中' },
  ])
  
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
  
  // 搜索
  function handleQuery() {
    queryParams.pageNum = 1
    getList()
  }
  
  // 重置
  function resetQuery() {
    proxy.resetForm("queryRef")
    handleQuery()
  }
  
  // 多选
  function handleSelectionChange(selection) {
    ids.value = selection.map(item => item.id)
    single.value = selection.length !== 1
    multiple.value = !selection.length
  }
  
  // 状态相关方法
  function getStatusType(status) {
    const statusMap = {
      0: 'info',    // 待启动
      1: 'success', // 运行中
      2: 'warning', // 已暂停
      3: 'success', // 已完成
      4: 'danger'   // 已取消
    }
    return statusMap[status] || 'info'
  }
  
  function getStatusText(status) {
    const statusMap = {
      0: '待启动',
      1: '运行中',
    }
    return statusMap[status] || '未知'
  }
  function getCallStatusText(status){
    const statusMap = {
      0: '未开始',
      1: '运行中',
      2: '暂停中',
      3: '已暂停',
      4: '已完成'
    }
    return statusMap[status] || '未知'
  }
  
  // 操作相关方法
  function handleView(row) {
    getTask(row.id).then(response => {
      addTaskTitle.value = '查看任务:' + row.taskName
      Object.assign(form, response.data)
      addTaskOpen.value = true
      viewTask.value = true
    })
  }
  function handleUpdate(row) {
    getTask(row.id).then(response => {
      addTaskTitle.value = '编辑任务:' + row.taskName
      Object.assign(form, response.data)
      addTaskOpen.value = true
      viewTask.value = false
    })
  }
  
  function handleStart(row) {
    proxy.$modal.confirm('确认启动任务"' + row.taskName + '"吗？').then(() => {
      return startTask(row.id)
    }).then(() => {
      proxy.$modal.msgSuccess("启动成功")
      getList()
    }).catch(() => {})
  }
  
  function handlePause(row) {
    proxy.$modal.confirm('确认暂停任务"' + row.taskName + '"吗？').then(() => {
      return pauseTask(row.id)
    }).then(() => {
      proxy.$modal.msgSuccess("暂停成功")
      getList()
    }).catch(() => {})
  }
  
  function handleDelete(row) {
    const taskIds = row.id || ids.value
    proxy.$modal.confirm('是否确认删除任务编号为"' + taskIds + '"的数据项?').then(() => {
      return delTask(taskIds)
    }).then(() => {
      getList()
      proxy.$modal.msgSuccess("删除成功")
    }).catch(() => {})
  }
  
  // 其他操作方法
  function handleAdd() {
    Object.assign(form, {id: null, taskName: null, callTemplateId: null, lineId: null,   remark: null})
    addTaskOpen.value = true
    addTaskTitle.value = '新建任务'
    viewTask.value = false
  }
  function addTaskCancel(){
    addTaskOpen.value = false
  }
  function addTaskSubmit(){
    addTaskOpen.value = false;
    getList()
  }
  function importCustomerSubmit(){
    customerImportOpen.value = false
    getList()
  }
  function handleImport() {
    customerImportOpen.value = true
  }
  function cancelImport(){
   
  }
  function getLineInfoList(){
    getLineInfo().then(res=>{
      lineInfoList.value = res.data || []
    })
  }
  onMounted(() => {
    getList()
    getLineInfoList()
  })
  </script>
  
  <style lang="scss" scoped>
  .progress-info {
    text-align: center;
    
    .progress-text {
      margin-top: 5px;
      font-size: 12px;
      color: #666;
    }
  }
  
  .time-separator {
    font-size: 12px;
    color: #999;
    margin: 2px 0;
  }
  
  .success-rate-high {
    color: #67c23a;
    font-weight: bold;
  }
  
  .success-rate-medium {
    color: #e6a23c;
    font-weight: bold;
  }
  
  .success-rate-low {
    color: #f56c6c;
    font-weight: bold;
  }
  </style>