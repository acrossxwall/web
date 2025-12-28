<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="任务ID" prop="taskId">
        <el-input
          v-model="queryParams.taskId"
          placeholder="请输入任务ID"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="任务名称" prop="taskName">
        <el-input
          v-model="queryParams.taskName"
          placeholder="请输入任务名称"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="线路" prop="lineId">
        <el-select v-model="queryParams.lineId" placeholder="请选择线路id" style="width: 240px;" clearable>
          <el-option
              v-for="item in lineInfoList"
              :key="item.lineId"
              :label="item.lineName"
              :value="item.lineId"
            />
        </el-select>
      </el-form-item>
      <el-form-item label="主叫" prop="callNumber">
        <el-input
          v-model="queryParams.callNumber"
          placeholder="请输入主叫"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="呼叫时间" style="width: 308px">
        <el-date-picker
          v-model="daterangeCallTime"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item label="模板" prop="callTemplateId">
        <el-select v-model="queryParams.callTemplateId" placeholder="请选择模板id" clearable style="width: 240px;">
          <el-option
              v-for="template in templateList"
              :key="template.id"
              :label="template.name"
              :value="template.id"
            />
        </el-select>
      </el-form-item>
      <el-form-item label="意向等级" prop="intentionLevel">
        <el-select v-model="queryParams.intentionLevel" placeholder="请选择意向等级" style="width: 240px;" clearable>
          <!-- <el-option
            v-for="dict in ${dictType}"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          /> -->
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['call:record:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="recordList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="呼叫id" align="center" prop="callId" />
      <el-table-column label="任务ID" align="center" prop="taskId" />
      <el-table-column label="任务名称" align="center" prop="taskName" />
      <el-table-column label="模板id" align="center" prop="callTemplateId" />
      <el-table-column label="模板名称" align="center" prop="callTemplateName" />
      <el-table-column label="线路名称" align="center" prop="lineName" />
      <el-table-column label="主叫" align="center" prop="callNumber" />
      <el-table-column label="外呼号码" align="center" prop="phone" />
      <el-table-column label="呼叫时间" align="center" prop="callTime" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.callTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="接通时间" align="center" prop="answerTime" />
      <el-table-column label="挂断时间" align="center" prop="hangupTime" />
      <el-table-column label="振铃时长" align="center" prop="ringSeconds" />
      <el-table-column label="挂断原因" align="center" prop="hangupReason" />
      <el-table-column label="意向等级" align="center" prop="intentionLevel" />
      <el-table-column label="意向描述" align="center" prop="intentionName" />
      <el-table-column label="通话时长" align="center" prop="duration" />
      <el-table-column label="呼叫状态" align="center" prop="status" />
      <el-table-column label="交互轮次" align="center" prop="interactiveCount" />
      <el-table-column label="自定义标签" align="center" prop="tags" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['call:record:edit']">修改</el-button>
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['call:record:remove']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <pagination
      v-show="total>0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </div>
</template>

<script setup name="Record">
import { listRecord, getRecord, delRecord, addRecord, updateRecord } from "@/api/call/record"
import { getReviewPassTemplate } from '@/api/dialogue/template'
import {getLineInfo} from '@/api/call/line'
const { proxy } = getCurrentInstance()

const recordList = ref([])
const open = ref(false)
const loading = ref(true)
const showSearch = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const title = ref("")
const daterangeCallTime = ref([])
const templateList = ref([])
const lineInfoList = ref([])
const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    taskId: null,
    taskName: null,
    callTemplateId: null,
    callId: null,
    lineId: null,
    callNumber: null,
    phone: null,
    callTime: null,
    intentionLevel: null,
    intentionName: null,
    status: null,
  },
})

const { queryParams, form } = toRefs(data)

/** 查询呼叫记录表列表 */
function getList() {
  loading.value = true
  queryParams.value.params = {}
  if (null != daterangeCallTime && '' != daterangeCallTime) {
    queryParams.value.params["beginCallTime"] = daterangeCallTime.value[0]
    queryParams.value.params["endCallTime"] = daterangeCallTime.value[1]
  }
  listRecord(queryParams.value).then(res => {
    res = res.data
    recordList.value = res.rows
    total.value = res.total
    loading.value = false
  })
}


// 表单重置
function reset() {
  form.value = {
    id: null,
  }
  proxy.resetForm("recordRef")
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
}

/** 重置按钮操作 */
function resetQuery() {
  daterangeCallTime.value = []
  proxy.resetForm("queryRef")
  handleQuery()
}

// 多选框选中数据
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.id)
  single.value = selection.length != 1
  multiple.value = !selection.length
}


/** 导出按钮操作 */
function handleExport() {
  proxy.download('biz/record/export', {
    ...queryParams.value
  }, `record_${new Date().getTime()}.xlsx`)
}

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

getList()
getTemplateList()
getLineInfoList()
</script>
