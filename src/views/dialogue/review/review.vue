<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="80px">
      <el-form-item label="模板id" prop="id">
        <el-input
          v-model="queryParams.callTemplateId"
          placeholder="请输入话术模板id"
          clearable
          @keyup.enter="handleQuery"
          style="width: 240px;"
        />
      </el-form-item>
      <el-form-item label="模板名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入话术模板名称"
          clearable
          @keyup.enter="handleQuery"
          style="width: 240px;"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 240px;">
          <el-option
            v-for="dict in template_status"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="reviewList" >
      <el-table-column label="提交人" align="center" prop="createBy" />
      <el-table-column label="话术模板名称" align="center" prop="name" />
      <el-table-column label="提交时间" align="center" prop="createTime" width="250">
        <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status">
        <template #default="scope">
          <dict-tag :options="template_status" :value="scope.row.status"/>
        </template>
      </el-table-column>
      <el-table-column label="审核时间" align="center" prop="checkTime" width="250">
        <template #default="scope">
            <span>{{ parseTime(scope.row.checkTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="审核备注" align="center" prop="remark" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" v-if="scope.row.status === 2"  icon="Check" @click="handleReview(scope.row, 3)" v-hasPermi="['dialogue:intention:review']">通过</el-button>
          <el-button link type="danger"  v-if="scope.row.status === 2"  icon="Close" @click="handleReview(scope.row, 4)" v-hasPermi="['dialogue:template:review']">驳回</el-button>
          <el-button link type="primary"  icon="View" @click="handleView(scope.row )" v-hasPermi="['dialogue:template:review']">预览</el-button>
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
    <TemplateView :open="viewTemplateOpen" :call-template-id="callTemplateId" :title="title" @close="closeReview"/>
    <reject-template v-if="rejectTemplateOpen" :open="rejectTemplateOpen" :call-template-id="callTemplateId" 
      :title="title" @close="closeReject" @submit="submitReject"/>
  </div>
</template>

<script setup name="TemplateReview">
import { listReview, reviewTemplate  } from "@/api/dialogue/review"
import TemplateView from '../template/view.vue'
import RejectTemplate from './reject.vue'
const { proxy } = getCurrentInstance()
const { template_status } = proxy.useDict('template_status')
const viewTemplateOpen = ref(false)
const rejectTemplateOpen=ref(false)
const callTemplateId = ref(null)
const title= ref('')
const reviewList = ref([])
const loading = ref(true)
const showSearch = ref(true)
const total = ref(0)
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    callTemplateId: null,
    name: null,
    status: null,
  },
})

const { queryParams } = toRefs(data)

/** 查询话术审核记录列表 */
function getList() {
  loading.value = true
  listReview(queryParams.value).then(res => {
    res = res.data
    reviewList.value = res.rows
    total.value = res.total
    loading.value = false
  })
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
function handleReview(row, status){
  let id = row.callTemplateId;
  callTemplateId.value = id;
  rejectTemplateOpen.value = status === 4
  if (status===3) {
    let data = {
      status: 3,
      callTemplateId:id
    }
    reviewTemplate(data).then(res=>{
      getList()
    })
  }else{
    title.value = '驳回模板：' + row.name
  }
  
  
}
function handleView(row ){
  callTemplateId.value = row.callTemplateId;
  title.value = '审核模板：' + row.name
  viewTemplateOpen.value = true
}
function closeReview() {
  viewTemplateOpen.value = false
}
function closeReject(){
  rejectTemplateOpen.value = false
  title.value = ''
}
function submitReject(){
  rejectTemplateOpen.value = false
  getList()
}
getList()
</script>
