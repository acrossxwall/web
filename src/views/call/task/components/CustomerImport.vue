<template>
    <el-dialog title="导入客户名单" :model-value="open" width="800px" append-to-body @close="cancel" @open="showDialog">
      <el-form ref="importFormRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="选择任务" prop="taskId">
          <el-select v-model="form.taskId" placeholder="请选择要导入的任务" @change="selectImportTaskId" style="width: 100%">
            <el-option
              v-for="task in taskList"
              :key="task.id"
              :label="task.taskName"
              :value="task.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="导入方式" prop="importType">
          <el-radio-group v-model="form.importType">
            <el-radio :value="1">Excel文件导入</el-radio>
            <el-radio :value="2">手动输入</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <!-- Excel导入 -->
        <div v-if="form.importType === 1">
          <el-form-item label="下载模板">
            <el-button type="primary" @click="downloadTemplate">下载Excel模板</el-button>
          </el-form-item>
          
          <el-form-item label="上传文件" prop="fileList">
            <el-upload
              ref="uploadRef"
              :file-list="form.fileList"
              :before-upload="beforeUpload"
              :http-request="customUpload"
              :limit="1"
              accept=".xlsx,.xls"
              drag
            >
              <el-icon class="el-icon--upload"><upload-filled /></el-icon>
              <div class="el-upload__text">
                将文件拖到此处，或<em>点击上传</em>
              </div>
              <template #tip>
                <div class="el-upload__tip">
                  只能上传xlsx/xls文件，且不超过50MB
                </div>
              </template>
            </el-upload>
          </el-form-item>
        </div>
        
        <!-- 手动输入 -->
        <div v-if="form.importType === 2">
          <el-form-item label="客户信息" prop="customers">
            <el-input
              v-model="form.customers"
              type="textarea"
              :rows="8"
              :placeholder="handlerCustomerPlaceHolder"
            />
          </el-form-item>
        </div>
        
        <!-- 预览数据 -->
        <el-form-item v-if="form.importType === 2 && previewData.length > 0" label="数据预览">
          <el-table :data="previewData" height="300" border>
            <el-table-column label="序号" type="index" width="60" />
            <el-table-column label="电话" prop="phone" />
            <el-table-column label="客户字典" prop="customerInfo" />
            <el-table-column label="状态" width="100">
              <template #default="scope">
                <el-tag :type="scope.row.valid ? 'success' : 'danger'">
                  {{ scope.row.valid ? '有效' : '无效' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
          <div class="preview-summary">
            <span>总计：{{ previewData.length }}条</span>
            <span class="valid-count">有效：{{ validCount }}条</span>
            <span class="invalid-count">无效：{{ invalidCount }}条</span>
          </div>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button v-if="form.importType === 2" @click="previewCustomerData">预览数据</el-button>
          <el-button type="primary" @click="submitImport" :disabled="!canSubmit">确认导入</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </template>
  
  <script setup name="CustomerImport">
  import { ref, reactive, computed } from 'vue'
  import { UploadFilled } from '@element-plus/icons-vue'
  import { add as uploadFile } from '@/api/tool/localStorage'
  import { importCustomers, getTaskCallTemplateDict, getAllProcessingTask } from '@/api/call/task'
  
  const { proxy } = getCurrentInstance()
  const handlerCustomerPlaceHolder = ref('请输入客户信息，格式：手机号码\n每行一个客户，用逗号分隔\n例如：13800138000')
  const taskList = ref([])
  const previewData = ref([])
  const props = defineProps({
    open:{
      type: Boolean ,
      default: false
    }
  })
  // 表单数据
  const form = reactive({
    taskId: undefined,
    importType: 1,
    fileList: [],
    customers: "",
    fileId:null,
  })
  
  // 表单验证规则
  const rules = {
    taskId: [
      { required: true, message: "请选择任务", trigger: "change" }
    ],
    importType: [
      { required: true, message: "请选择导入方式", trigger: "change" }
    ]
  }
  
  // 计算属性
  const validCount = computed(() => previewData.value.filter(item => item.valid).length)
  const invalidCount = computed(() => previewData.value.filter(item => !item.valid).length)
  const canSubmit = computed(() =>  (form.importType === 1 && form.fileId)  ||  (form.importType === 2 && previewData.value.length > 0 && validCount.value > 0))
  
  // 显示对话框
  function showDialog( ) {
    open.value = true
    getAllProcessingTask().then(res=>{
      taskList.value = res.data || []
    })
    reset()
  }
  
  // 重置表单
  function reset() {
    Object.assign(form, {
      taskId: undefined,
      importType: 1,
      fileList: [],
      customers: ""
    })
    previewData.value = []
    proxy.resetForm("importFormRef")
  }
  
  // 下载模板
  function downloadTemplate() {
    if (!form.taskId) {
      proxy.$message.error('请先选择任务');
      return;
    }
    proxy.download("api/call/customer/importTemplate", {
        ...form.taskId,
      },`任务导入模板_${new Date().getTime()}.xlsx`)
  }

  function selectImportTaskId(val) {
    console.log(val)
    getTaskCallTemplateDict(form.taskId).then(res=>{
      let dict = res.data
      if (dict && dict.length>0) {
        let placeholder = '请输入客户信息，格式：'+dict.join(',')+'\n每行一个客户，用逗号分隔\n例如：13800138000,客户字典'
        handlerCustomerPlaceHolder.value = placeholder
      }
    })
  }
  
  // 文件上传前验证
  function beforeUpload(file) {
    const isExcel = file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || 
                    file.type === 'application/vnd.ms-excel'
    const isLt10M = file.size / 1024 / 1024 < 50
  
    if (!isExcel) {
      proxy.$message.error('只能上传Excel文件!')
      return false
    }
    if (!isLt10M) {
      proxy.$message.error('文件大小不能超过50MB!')
      return false
    }
    return true
  }
  
  // 自定义上传
  function customUpload(options) {
    const {  file  } = options;
    let data = new FormData()
    data.append("file", file, options.file.name)
    uploadFile(data).then(res => {
      if (res.code=='200') {
        form.fileId = res.data
      }
    })
  }
  
  // 预览数据
  function previewCustomerData() {
    if (form.importType === 2 && form.customers.trim()) {
      const lines = form.customers.trim().split('\n')
      previewData.value = lines.map((line, index) => {
        let parts = line.split(',')
        const phone = parts[0]?.trim() || ''
        const customerInfo = parts.splice(1)?.join(',')
        
        // 简单的手机号验证
        const valid = /^1[3-9]\d{9}$/.test(phone)
        
        return {   phone, customerInfo, valid }
      }).filter(item => item.phone)
    }
  }
  
  // 提交导入
  function submitImport() {
    if (!canSubmit.value) {
      proxy.$message.warning('没有有效数据可导入')
      return
    }
    
    const validCustomers = previewData.value.filter(item => item.valid)
    const importData = {
      taskId: form.taskId,
      importType: form.importType,
      fileId: form.fileId,
      customers:  form.importType === 2?validCustomers:null
    }
    
    importCustomers(importData).then(response => {
      proxy.$modal.msgSuccess('上传成功，请稍后到导入记录查看结果')
      open.value = false
      emit('refresh')
    }).catch(error => {
      proxy.$message.error('导入失败：' + error.message)
    })
  }
  
  // 取消
  function cancel() {
    reset()
    emit('cancel')
  }
  
  
  // 定义事件
  const emit = defineEmits(['refresh', 'cancel'])
  </script>
  
  <style lang="scss" scoped>
  .preview-summary {
    margin-top: 10px;
    text-align: right;
    
    span {
      margin-left: 15px;
      
      &.valid-count {
        color: #67c23a;
      }
      
      &.invalid-count {
        color: #f56c6c;
      }
    }
  }
  </style>