<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="意向等级" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入意向等级"
          clearable
          @keyup.enter="handleQuery"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5"  v-if="!readonly">
        <el-button
          type="primary"
          plain
          :disabled="readonly"
          icon="Plus"
          @click="handleAdd"
          v-hasPermi="['dialogue:template:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <span>当以下意向等级规则未命中时，设置默认等级为：</span>
        <el-select  :disabled="readonly" v-model="defaultIntention" placeholder="请选择默认意向等级" style="width: 180px;" @change="handDefaultIntentionSelect">
          <el-option
            v-for="item in intentionData"
            :key="item.level"
            :label="`${item.level}-${item.desc}`"
            :value="item.level"
          ></el-option> 
        </el-select> 
      </el-col>
    </el-row>

    <el-table v-loading="loading"  :data="intentionList" @selection-change="handleSelectionChange">
      <el-table-column   width="55" align="center" >
        <template #default >
          <el-icon class="drag-handle"><Sort /></el-icon>
        </template>
      </el-table-column>
      <el-table-column label="意向等级"  width="100"  align="center" prop="name" />
      <el-table-column label="描述"  width="200"  align="center" prop="description" />
      <el-table-column label="排序"  width="55"  align="center" prop="sort" />
      <el-table-column label="规则内容" align="center" prop="ruleContent" >
        <template #default="scope">
          <span>{{ parseRuleContent(scope.row.ruleContent) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作"  width="200"  align="center" class-name="small-padding fixed-width"  v-if="!readonly">
        <template #default="scope">
          <el-button  :disabled="readonly" link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['dialogue:template:edit']">修改</el-button>
          <el-button  :disabled="readonly" link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['dialogue:template:remove']">删除</el-button>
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

    <!-- 添加或修改意向等级对话框 -->
    <el-drawer  :title="title" v-model="open" size="50%" append-to-body>
      <el-form ref="intentionRef" :model="form" :rules="rules" label-width="100px"  :disabled="readonly">
        <el-form-item label="意向等级: " prop="name">
          <el-select v-model="form.name" placeholder="请选择意向等级" style="width: 180px;" >
            <el-option
             v-for="letter in letters" :key="letter" :value="letter" :label="letter"
            ></el-option> 
            
          </el-select> 
        </el-form-item>
        <el-form-item label="意向描述: " prop="description">
          <el-input v-model="form.description" placeholder="请输入内容" />
        </el-form-item>
        <el-form-item label="规则: " prop="ruleContent">
          <div v-for="(item,index) in ruleData" style="width: 550px;">
            <el-row :gutter="10" class="mb8">
              <el-col :span="1.5">
                <el-select v-model="item.condition" placeholder="请选择条件" style="width: 180px;">
                  <el-option
                    v-for="dict in intentionConditions"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  ></el-option> 
                </el-select> 
              </el-col>
              <el-col :span="1.5">
                <el-select v-if="item.condition < 7" v-model="item.operation" style="width: 100px;">
                  <el-option 
                    v-for="dict in intentionOperations"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  ></el-option>
                </el-select>
              </el-col>
              <el-col :span="1.5">
                <el-input v-if="item.condition < 7"
                  v-model="item.value"
                  style="max-width: 150px"
                  placeholder="请输入"
                >
                  <template #append><span v-if="item.condition < 6">次</span><span v-else>秒</span> </template>
                </el-input>
                <el-select v-else-if="item.condition==7" v-model="item.value" style="width: 240px;">
                  <el-option v-for="item in knowledgeList" :key="item.id" :label="item.name" :value="item.id"></el-option>
                </el-select>
                <el-select v-else-if="item.condition==8" v-model="item.value" style="width: 240px;">
                  <el-option 
                    v-for="item in nodeLables"
                    :key="item"
                    :label="item"
                    :value="item"
                  ></el-option>
                </el-select>
              </el-col>
              <el-col :span="1.5">
                <el-icon v-if="index >= 0 && ruleData.length>1" :size="20" color="#F56C6C" class="operator-icon">
                  <Delete />
                </el-icon>
                <el-icon v-if="index == ruleData.length - 1" @click="addIntentionRule" :size="20" color="#409EFF" class="operator-icon">
                  <CirclePlus />
                </el-icon>
              </el-col>
            </el-row>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :disabled="readonly" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<script setup name="IntentionLevel">
import { listIntentionLevel, getIntentionLevel, delIntentionLevel, addIntentionLevel, 
  updateIntentionLevel,getIntentionLevelList,setDefaultIntentionLevel,setIntentionLevelSort } from "@/api/dialogue/level"
import {getKnowledgeAllbyCallTemplateId} from '@/api/dialogue/knowledge'
import {getNodeLabelsList} from '@/api/dialogue/flow'
import { ref } from "vue"
import { CirclePlus, Delete, Sort  } from '@element-plus/icons-vue'
import Sortable from 'sortablejs'
const { proxy } = getCurrentInstance()
const letters = Array.from({length: 20}, (_, i) => String.fromCharCode(65 + i));
const intentionList = ref([])
const open = ref(false)
const loading = ref(true)
const showSearch = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const title = ref("")
const defaultIntention=ref(null)
const readonly = ref(false)
const knowledgeList=ref([])
const nodeLables = ref([])
const props = defineProps({
  callTemplateId: {
    type: Number,
  },
  templateReadonly: {
    type: Boolean,
    default: false,
  }
})
const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    name: null,
    description: null,
    callTemplateId: null
  },
  rules: {
    name: [{ required: true, message: "意向等级不能为空", trigger: "blur" }, { min: 1, max: 10, message: "长度必须介于 1 和 10 之间", trigger: "blur" }],
    description: [{ required: true, message: "意向描述不能为空", trigger: "blur" },{ min: 1, max: 20, message: "长度必须介于 2 和 10 之间", trigger: "blur" }],
    sort: [{ required: true, message: "排序不能为空", trigger: "blur" }],
  }
})
const intentionConditions = ref([
  {"label":"交互轮次","value":0},
  {"label":"触发业务问题次数","value":1},
  {"label":"触发肯定次数","value":2},
  {"label":"触发否定次数","value":3},
  {"label":"触发拒绝次数","value":4},
  {"label":"用户静默次数","value":5},
  {"label":"通话时长","value":6},
  {"label":"触发知识库","value":7},
  {"label":"触发节点标签","value":8},
])
const intentionOperations=ref([
  {"label":">=","value":1},
  {"label":"=","value":0},
  {"label":"<=","value":-1}
])
const ruleData=ref([
  { }
])
const intentionData = ref([])
const { queryParams, form, rules } = toRefs(data)
function getIntentionData() {
  let id = queryParams.value.callTemplateId || props.callTemplateId
  getIntentionLevelList(id).then(res=>{
    intentionData.value = res.data
    const defaultItem = res.data.find(item => item.type === 1);
    if (defaultItem) {
      defaultIntention.value = defaultItem.level;  // 设置默认选中
    }
  })
}
function handDefaultIntentionSelect(val){
  console.log(val)
  let id = queryParams.value.callTemplateId || props.callTemplateId
  defaultIntention.value = val 
  let data={
    level: val,
    callTemplateId: id
  }
  setDefaultIntentionLevel(data).then(res=>{
     proxy.$modal.msgSuccess("设置成功")
  })
}
/** 查询意向等级列表 */
function getList() {
  loading.value = true
  readonly.value = props.templateReadonly
  queryParams.value.callTemplateId = queryParams.value.callTemplateId || props.callTemplateId
  listIntentionLevel(queryParams.value).then(res => {
    res = res.data
    intentionList.value = res.rows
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
    name: null,
    description: null,
    sort: null,
    ruleContent: null,
    callTemplateId: null
  }
  ruleData.value=[{}]
  proxy.resetForm("intentionRef")
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
  getIntentionData()
  getTemplateKnowledgeList()
  getTemplateNodeLabelsList()
}

/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryRef")
  handleQuery()
}
function addIntentionRule(){
  ruleData.value.push({})
}
// 多选框选中数据
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.id)
  single.value = selection.length != 1
  multiple.value = !selection.length
}

/** 新增按钮操作 */
function handleAdd() {
  reset()
  open.value = true
  title.value = "添加意向等级"
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset()
  const _id = row.id || ids.value
  getIntentionLevel(_id).then(response => {
    form.value = response.data
    ruleData.value = JSON.parse(response.data.ruleContent)
    if (!ruleData.value) {
      ruleData.value=[{}]
    }
    open.value = true
    title.value = "修改意向等级"
  })
}

/** 提交按钮 */
function submitForm() {
  let ruleContent = ruleData.value
  proxy.$refs["intentionRef"].validate(valid => {
    if (valid) {
      form.value.ruleContent = JSON.stringify(ruleContent)
      form.value.callTemplateId = queryParams.value.callTemplateId || props.callTemplateId
      if (form.value.id != null) {
        updateIntentionLevel(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          open.value = false
          getList()
          getIntentionData()
        })
      } else {
        addIntentionLevel(form.value).then(response => {
          proxy.$modal.msgSuccess("新增成功")
          open.value = false
          getList()
          getIntentionData()
        })
      }
    }
  })
}
function changeTemplateId(value){
 queryParams.value.callTemplateId = value
 handleQuery()
}
/** 删除按钮操作 */
function handleDelete(row) {
  const _ids = row.id || ids.value
  proxy.$modal.confirm('是否确认删除意向等级编号为"' + _ids + '"的数据项？').then(function() {
    return delIntentionLevel(_ids)
  }).then(() => {
    getList()
    getIntentionData()
    proxy.$modal.msgSuccess("删除成功")
  }).catch(() => {})
}
function formatCondition(cond) {
  let conditionMap = intentionConditions.value
  let operationMap = intentionOperations.value
  const conditionObj = conditionMap.find(item => item.value === cond.condition);
  let conditionStr = conditionObj ? conditionObj.label : cond.condition;
  
  // 当condition <7时才格式化operation
  if (cond.condition < 7) {
    const operationObj = operationMap.find(item => item.value === cond.operation);
    const operationStr = operationObj ? operationObj.label : cond.operation;
    return `${conditionStr} ${operationStr} ${cond.value}`;
  } else {
    let value = cond.value;
    let ret = '';
    if (cond.condition==7) {
      const knowledgeObj = knowledgeList.value.find(item => item.id === value);
      ret = knowledgeObj ? knowledgeObj.name : '';
    }else if(cond.condition==8) {
      ret = value;
    }
    return `${conditionStr}:${ret}`;
  }
}
function parseRuleContent(ruleContent){
  if (!ruleContent) {
    return '';
  }
  let conditionObj = JSON.parse(ruleContent)
  return conditionObj.map(formatCondition).join(' 并且 ');
}
function getTemplateKnowledgeList(){
  let id = queryParams.value.callTemplateId || props.callTemplateId
  getKnowledgeAllbyCallTemplateId(id).then(res=>{
    res = res.data
    knowledgeList.value = res
  })
}
function getTemplateNodeLabelsList(){
  let id = queryParams.value.callTemplateId || props.callTemplateId
  getNodeLabelsList(id).then(res=>{
    nodeLables.value = res.data
  })
}
watch(() => props.callTemplateId, value => changeTemplateId(value))
watch(()=> props.templateReadonly, value => {readonly.value=value})
getList()
getIntentionData()
getTemplateKnowledgeList()
getTemplateNodeLabelsList()
onMounted(() => {
  const element = document.querySelector('.el-table__body > tbody')
  Sortable.create(element, {
    handle: ".drag-handle",
    ghostClass: "sortable-ghost",
    chosenClass: "sortable-chosen",
    onEnd: (evt) => {
      let oldIndex = evt.oldIndex;
      let newIndex = evt.newIndex;
      if (oldIndex == newIndex ) {
        return;
      }
      let oldId = intentionList.value[oldIndex].id
      let callTemplateId = queryParams.value.callTemplateId || props.callTemplateId
      let data={
        sort: newIndex,
        id: oldId,
        callTemplateId: callTemplateId
      }
      setIntentionLevelSort(data).then(res=>{
        console.log(res);
        intentionList.value=[]
        getList()
      })
    }
  })
})
</script>
<style lang="scss">
  .operator-icon{
    padding-top: 10px;
    margin-right: 8px;
  }
  .sortable-ghost {
    opacity: 0.6;
    background-color: #f5f7fa !important;
  }
  .sortable-chosen {
    background-color: #ecf5ff !important;
  }
</style>