<template>
    <el-drawer :title="title" :model-value="open" size="50%" append-to-body @close="cancel" @open="showDialog" >
      <el-form ref="taskFormRef" :model="form" :rules="rules" :disabled="readonly" label-width="140px">
        <el-form-item label="任务名称：" prop="taskName">
          <el-input v-model="form.taskName" placeholder="请输入任务名称" />
        </el-form-item>
        <el-form-item label="话术模板：" prop="callTemplateId">
          <el-select v-model="form.callTemplateId" placeholder="请选择话术模板" style="width: 100%">
            <el-option
              v-for="template in templateList"
              :key="template.id"
              :label="template.name"
              :value="template.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="外呼线路：" prop="lineId">
          <el-select v-model="form.lineId" placeholder="请选择线路" style="width: 100%">
            <el-option
              v-for="item in lineInfoList"
              :key="item.lineId"
              :label="item.lineName"
              :value="item.lineId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="并发数：" prop="lineConcurrent">
          <el-input-number 
            v-model="form.lineConcurrent" 
            :min="1"
            :max="maxConcurrent"
            style="width: 50%"
            placeholder="请输入并发数"
          />
          <el-tag v-if="maxConcurrent !== undefined" type="info" effect="plain" style="margin-left:10px">最大：{{ maxConcurrent }}</el-tag>
        </el-form-item>
        <el-form-item   prop="allowTime">
          <template #label>
            拨打时间段：
            <el-tooltip content="允许外呼的时间范围" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-time-picker
            v-model="callTime"
            is-range
            range-separator="-"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            :disabled-seconds="disabledSeconds"
            value-format="HH:mm"
          />
        </el-form-item>
        <el-form-item prop="denyTime">
          <template #label>
            禁拨时间段：
            <el-tooltip content="禁止外呼的时间范围" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-time-picker
            v-model="forbiddenTime"
            is-range
            range-separator="-"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            :disabled-seconds="disabledSeconds"
            value-format="HH:mm"
          />
        </el-form-item>
        <el-form-item label="拨打周期：" prop="allowDay">
          <el-checkbox-group v-model="allowDayList">
            <el-checkbox v-for="item in dayList" :label="item.label" :value="item.value"   :key="item.value"/>
          </el-checkbox-group>
        </el-form-item>
        <el-divider border-style="dashed" />
        <el-form-item label="发送挂机短信：">
          <el-switch :active-value="1" :inactive-value="0" v-model="form.enableSendSms" /> 
        </el-form-item>
        <el-form-item v-if="form.enableSendSms" label="短信模板：">
          <el-select   v-model="form.smsTemplateId" style="width: 240px;" placeholder="请选择短信模板">
            <el-option v-for="item in smsOptions" :key="item.id" :label="item.name" :value="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-divider border-style="dashed" />
        <el-form-item label="自动重呼：">
          <el-switch :active-value="1" :inactive-value="0" v-model="form.retryOpen" /> 
        </el-form-item>
        <el-form-item v-if="form.retryOpen" label="重呼间隔：" prop="retryInterval">
          <el-input  
            v-model="form.retryInterval" 
            :min="1" 
            :max="5" 
            style="width: 50%"
            placeholder="请输入重呼间隔"
          > <template #append>/分钟</template></el-input>
        </el-form-item>
        <el-form-item v-if="form.retryOpen" label="重呼次数：" prop="retryCount">
          <el-input-number  
            v-model="form.retryCount" 
            :min="1" 
            :max="5" 
            style="width: 50%"
            placeholder="请输入重呼次数"
          /> 
        </el-form-item>
        <el-form-item v-if="form.retryOpen" label="重呼条件：" prop="retryCondition">
          <el-checkbox-group v-model="retryConditionList">
            <el-checkbox v-for="item in callStatus" :label="item.label" :key="item.value" :value="item.value" />
          </el-checkbox-group>
        </el-form-item>
        <el-divider border-style="dashed" />
        <el-form-item label="备注：" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer" v-if="!readonly">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-drawer>
  </template>
  
  <script setup name="TaskForm">
  import { addTask, updateTask } from '@/api/call/task'
  import { getReviewPassTemplate } from '@/api/dialogue/template'
  import {getLineInfo} from '@/api/call/line'
  const props = defineProps({
    title: {
      type: String,
      default: ''
    },
    open: {
      type: Boolean,
      default: false
    },
    formData: {
      type: Object
    },
    readonly: {
      type: Boolean,
      default: false,
    }
  })
  const { proxy } = getCurrentInstance()
  
  
  const templateList = ref([])
  const smsOptions= ref([])
  const lineInfoList=ref([])
  const dayList = ref([
    { value: 7, label: '周日' },
    { value: 1, label: '周一' },
    { value: 2, label: '周二' },
    { value: 3, label: '周三' },
    { value: 4, label: '周四' },
    { value: 5, label: '周五' },
    { value: 6, label: '周六' }
  ])
  const callStatus =ref([
    {value:0, label: '无应答'}
  ])
  const callTime = ref ([
    '09:00:00',
    '21:00:00'
  ])
  const forbiddenTime = ref ([
    '12:00:00',
    '13:00:00'
  ])

  const allowDayList=ref([7,1,2,3,4,5,6])
  const retryConditionList=ref([])
  // 表单数据
  const form = reactive({
    id: undefined,
    taskName: "",
    callTemplateId: undefined,
    lineId: undefined,
    lineConcurrent: undefined,
    retryCount: 3,
    status: 1,
    remark: "",
    retryOpen:0,
    retryInterval:'',
    enableSendSms:0,
    smsTemplateId:undefined
  })
  
  // 表单验证规则
  const rules = {
    taskName: [
      { required: true, message: "任务名称不能为空", trigger: "blur" }
    ],
    callTemplateId: [
      { required: true, message: "请选择话术模板", trigger: "blur" }
    ],
    lineId: [
      { required: true, message: "请选择线路", trigger: "blur" }
    ],
    lineConcurrent: [
    { required: true, message: "请输入并发数", trigger: "blur" },
      { validator: validateConcurrent, trigger: ["blur", "change"] }
    ],
    allowTime: [
      { required: true, message: "请选择拨打时间段", trigger: "blur" }
    ],
    allowDay: [
      { required: true, message: "请选择拨打周期", trigger: "change" }
    ],
    retryInterval:[
      { required: true, message: "请输入重呼间隔", trigger: "blur" }, 
      { pattern: /^[12345]$/, message: "请输入1-5之间的数值", trigger: "blur" }
    ],
    retryCount:[
      { required: true, message: "请输入重呼次数", trigger: "blur" }, 
    ],
    retryCondition:[{ required: true, message: "请选择重呼条件", trigger: "blur" }, ]
  }

  const maxConcurrent = computed(() => {
    const selected = lineInfoList.value.find(item => item.lineId === form.lineId)
    return selected && selected.concurrency ? Number(selected.concurrency) : undefined
  })

  function validateConcurrent(rule, value, callback) {
    if (value === undefined || value === null || value === "") {
      callback(new Error("请输入并发数"))
      return
    }
    const max = maxConcurrent.value
    if (max !== undefined && Number(value) > Number(max)) {
      callback(new Error(`并发数不能超过${max}`))
      return
    }
    callback()
  }

  watch(() => form.lineId, () => {
    const max = maxConcurrent.value
    if (max !== undefined && form.lineConcurrent !== undefined && Number(form.lineConcurrent) > Number(max)) {
      form.lineConcurrent = Number(max)
    }
  })
  // 获取话术模板列表
  function getTemplateList() {
    getReviewPassTemplate().then(response => {
      templateList.value = response.data || []
    })
  }
  function getLineInfoList(){
    getLineInfo().then(res=>{
      lineInfoList.value = res.data || []
    })
  }
  // 显示对话框
  function showDialog() {
    let row = props.formData;
    if (row && row.id) {
      if (row.allowDay  ) {
        allowDayList.value = row.allowDay.split(',').map(item=> parseInt(item))
      } 
      if (row.allowTime) {
        callTime.value = row.allowTime.split('-')
      } 
      if (row.forbiddenTime) {
        forbiddenTime.value = row.forbiddenTime.split('-')
      } 
      if (row.retryCondition) {
        retryConditionList.value = row.retryCondition.split(',')
      } 
      Object.assign(form, row)
    } else {
      reset()
    }
    getTemplateList()
    getLineInfoList();
  }
  const makeRange = (start , end ) => {
    const result  = []
    for (let i = start; i <= end; i++) {
      result.push(i)
    }
    return result
  }
  const disabledSeconds = (hour , minute ) => {
    return makeRange(1, 59)
  }
  // 重置表单
  function reset() {
    Object.assign(form, {
      id: undefined,
      taskName: "",
      callTemplateId: undefined,
      lineId: undefined,
      lineConcurrent: 1,
      retryCount: 3,
      status: 1,
      enableSendSms:0,
      remark: "",
      retryOpen:0,
      retryInterval:'',
      smsTemplateId:undefined
    })
    proxy.resetForm("taskFormRef")
  }
  
  // 提交表单
  function submitForm() {
    if (allowDayList.value && allowDayList.value.length>0) {
      form.allowDay = allowDayList.value.join(',')
    }else{
      form.allowDay = undefined
    }
    if (callTime.value && callTime.value.length>0) {
      form.allowTime = callTime.value.join('-')
    }else{
      form.allowTime = undefined
    }
    if (forbiddenTime.value && forbiddenTime.value.length>0) {
      form.denyTime = forbiddenTime.value.join('-')
    }else{
      form.denyTime = undefined
    }
    if (retryConditionList.value && retryConditionList.value.length>0) {
      form.retryCondition = retryConditionList.value.join(',')
    }else{
      form.retryCondition = undefined
    }
    proxy.$refs["taskFormRef"].validate(valid => {
      if (valid) {
        const submitData = { ...form }
        
        if (form.id != undefined) {
          updateTask(submitData).then(response => {
            proxy.$modal.msgSuccess("修改成功")
            emit('refresh')
          })
        } else {
          addTask(submitData).then(response => {
            proxy.$modal.msgSuccess("新增成功")
            emit('refresh')
          })
        }
      }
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