<template>
  <!-- 导入关键词 -->
  <el-dialog title="导入关键词" :model-value="visible" width="500px" top="5vh" @open="showOpen" >
    <el-form :model="queryParams" ref="queryRef" :inline="true">
      <el-form-item label="分类名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入名称"
          clearable
          style="width: 120px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <el-row>
      <el-table @row-click="clickRow" ref="table" :data="categoryList" @selection-change="handleSelectionChange" height="260px">
        <el-table-column type="selection" width="55"></el-table-column>
        <el-table-column prop="name" label="分类名称" :show-overflow-tooltip="true"></el-table-column>
        <el-table-column prop="createTime" label="创建时间"></el-table-column>
      </el-table>
      <pagination
        v-show="total>0"
        :total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="getList"
      />
    </el-row>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="handleImportWords">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup name="ImportCategory">
import {  listCategory } from "@/api/dialogue/category"
import { listWordsByIds } from '@/api/dialogue/words'
const { proxy } = getCurrentInstance()
const propts = defineProps({
    visible:{
        type: Boolean,
        default: false
    }
})
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  name: undefined,
})
const categoryList=ref([])
const categorys=ref([])
const total=ref(0)
const emit = defineEmits(['cancel','submit'])

/** 单击选择行 */
function clickRow(row) {
  proxy.$refs.table.toggleRowSelection(row)
}

/** 多选框选中数据 */
function handleSelectionChange(selection) {
  categorys.value = selection.map(item => item.id)
}
function showOpen(){
  categorys.value =[]
  getList()
}

/** 查询表数据 */
function getList() {
  listCategory(queryParams).then(res => {
    res = res.data
    categoryList.value = res.rows
    total.value = res.total
  })
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.pageNum = 1
  getList()
}

/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryRef")
  handleQuery()
}

/** 导入按钮操作 */
function handleImportWords() {
    let ids = categorys.value
    if (!ids || ids.length==0) {
        return;
    }
    listWordsByIds({categoryIds:ids}).then(res=>{
        console.log(res)
        if (!res.data || res.data.length==0) {
            proxy.$modal.msgWarning("选择的分类关键词为空")
        }else{
            emit('submit', res.data)
        }
        
    })
}

function cancel(){
    emit('cancel')
}

</script>