<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="类型" prop="type">
        <el-select v-model="queryParams.type" placeholder="请选择类型" style="width: 120px;" clearable>
          <el-option
              v-for="item in verbalType"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
        </el-select>
      </el-form-item>
      <el-form-item label="来源" prop="source">
        <el-select v-model="queryParams.source" placeholder="请选择来源" style="width: 120px;" clearable>
          <el-option
              v-for="item in verbalSource"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-input v-model="queryParams.content" placeholder="请输入话术内容" style="width: 240px" clearable />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8"  v-if="!readonly">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          :disabled="readonly"
          @click="handleImport"
          v-hasPermi="['dialogue:template:import']"
        >导入录音</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['dialogue:template:export']"
        >导出</el-button>
      </el-col>
    </el-row>

    <el-table v-loading="loading" :data="verbalList" @selection-change="handleSelectionChange">
      <el-table-column label="话术编号" align="center" prop="id" />
      <el-table-column label="名称" align="center" prop="name" />
      <el-table-column label="类型" align="center" prop="type" >
        <template #default="scope">
          <span>{{ parseVerbalType(scope.row.type) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="来源" align="center" prop="source" >
        <template #default="scope">
          <span>{{ parseSourceType(scope.row.source) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" >
        <template #default="scope">
          <span>{{ parseVerbalStatus(scope.row.status) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="话术内容" align="left" prop="content" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary"  icon="VideoPlay" @click="handlerAudioPlay(scope.row)" >播放</el-button>
          <el-button  v-if="!readonly" :disabled="readonly" link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['dialogue:template:edit']">修改</el-button>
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
  <div>
    <verbal-wav-import 
    :dialogVisible="verbalWavFileImport" 
    :call-template-id="props.callTemplateId" 
    @cancel="cancelImport"
    @confirm="confirmImport"
    :readonly="readonly"
    />
  </div>
  <div>
    <audio-play :visiable="showPlay" :url="recordUrl" @close="handlerClose"/>
  </div>
</template>

<script setup name="Verbal">
import { listVerbal, getVerbal, delVerbal } from "@/api/dialogue/verbal"
import VerbalWavImport from './file.vue'
import AudioPlay from '../../../components/AudioPlay/index.vue'
const { proxy } = getCurrentInstance()

const verbalList = ref([])
const open = ref(false)
const loading = ref(true)
const showSearch = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const title = ref("")
const verbalWavFileImport=ref(false)
const showPlay = ref(false)
const recordUrl = ref('')
const readonly = ref(false)
const props = defineProps({
  callTemplateId: {
    type: Number,
  },
  templateReadonly: {
    type: Boolean,
    default: false,
  }
})
const verbalType = ref([
  {
    value: 1,
    label: 'tts'
  },
  {
    value: 2,
    label: '录音'
  }
])
const verbalSource=ref([
  {
    value: 1,
    label: '节点'
  },
  {
    value: 2,
    label: '知识库'
  },
  {
    value: 3,
    label: '全局'
  }
])
const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    callTemplateId: null,
    name: null,
    content: null,
    type: null,
    source: null,
    status: null,
  },
  rules: {
  }
})

const { queryParams, form } = toRefs(data)

/** 查询话术列表 */
function getList() {
  loading.value = true
  readonly.value = props.templateReadonly
  queryParams.value.callTemplateId = queryParams.value.callTemplateId || props.callTemplateId
  listVerbal(queryParams.value).then(res => {
    res = res.data
    verbalList.value = res.rows
    total.value = res.total
    loading.value = false
  })
}

// 取消按钮
function cancel() {
  open.value = false
  reset()
}

// 表单重置
function reset() {
  form.value = {
    id: null,
  }
  proxy.resetForm("verbalRef")
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
}

/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryRef")
  handleQuery()
}

// 多选框选中数据
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.id)
  single.value = selection.length != 1
  multiple.value = !selection.length
}

/** 导入按钮操作 */
function handleImport() {
  verbalWavFileImport.value = true
}
function cancelImport(){
  verbalWavFileImport.value = false
}
function confirmImport(){
  verbalWavFileImport.value = false
}
function handlerAudioPlay(row){
  recordUrl.value = row.recording
  showPlay.value = true
}
function handlerClose(){
  recordUrl.value = ''
  showPlay.value = false
}
/** 修改按钮操作 */
function handleUpdate(row) {
  reset()
  const _id = row.id || ids.value
  getVerbal(_id).then(response => {
    form.value = response.data
    open.value = true
    title.value = "修改话术"
  })
}
function parseSourceType(source){
  let ret = '';
  verbalSource.value.map(item=>{
    if ( item.value == source) {
      ret = item.label
    }
  })
  return ret;
}

function parseVerbalType(type){
  let ret = '';
  verbalType.value.map(item=>{
    if ( item.value == type) {
      ret = item.label
    }
  })
  return ret;
}

function parseVerbalStatus(status){
  return status===1?'已上传':'未上传';
}

/** 删除按钮操作 */
function handleDelete(row) {
  const _ids = row.id || ids.value
  proxy.$modal.confirm('是否确认删除话术编号为"' + _ids + '"的数据项？').then(function() {
    return delVerbal(_ids)
  }).then(() => {
    getList()
    proxy.$modal.msgSuccess("删除成功")
  }).catch(() => {})
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('api/dialogue/verbal/export', {
    ...queryParams.value
  }, `话术_${new Date().getTime()}.xlsx`)
}
function changeTemplateId(value){
 queryParams.value.callTemplateId = value
 handleQuery()
}
getList()
watch(() => props.callTemplateId, value => changeTemplateId(value))
watch(()=> props.templateReadonly, value => {readonly.value=value})
</script>
