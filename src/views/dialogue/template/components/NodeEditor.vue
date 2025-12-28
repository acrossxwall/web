<template>
  <div class="node-editor">
    <el-drawer
      :model-value="visible"
      :title="title"
      direction="rtl"
      size="50%"
      :before-close="handleClose"
    >
      <div class="editor-content">
        <!-- 基本信息 -->
        <el-form :model="formData" :rules="rules" label-width="100px" :disabled="readonly" class="editor-form">
          <el-form-item label="节点名称" prop="nodeName">
            <el-input :disabled="readonly" v-model="formData.nodeName" placeholder="请输入节点名称" />
          </el-form-item>
           <!-- 播放配置 -->
          <!-- <el-form-item label="播放方式">
            <el-radio-group v-model="formData.verbalType">
              <el-radio   :value="0">顺序</el-radio>
              <el-radio :value="1"  >随机</el-radio>
            </el-radio-group>
          </el-form-item> -->
          <!-- 节点话术 -->
          <div v-for="(item,index) in verbalList"  >
            <el-form-item :label="`节点话术-${index+1}`"  prop="verbalContent">
              <el-input
                v-model="item.verbalContent"
                :disabled="readonly"
                type="textarea"
                :rows="3"
                placeholder="请输入节点话术"
              />
            </el-form-item>
            <el-form-item label="上传录音">
                <el-upload ref="verbalForm" :file-list="item.verbalFileList"  action="#" :disabled="readonly"
                    :data="{ index: index }"
                    :before-upload="verbalFormBeforeUpload" 
                    :http-request="requestUpload" :limit="1" accept=".wav">
                    <el-button :disabled="readonly"  type="primary" >点击上传</el-button>
                </el-upload>
            </el-form-item>
          </div>
          <!-- 意图配置 -->
          <el-form-item v-if="formData.nodeType != 3" label="意图配置">
            <div class="conditions-container">
              <el-table v-loading="loading" :data="intentionList"  ref="intentionRef" @selection-change="handleSelectionChange">
                <el-table-column type="selection" width="55" :selectable="selectIntention" align="center" :disabled="readonly" />
                <el-table-column label="意图名称" align="center" prop="name" />
                <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
                  <template #default="scope">
                    <el-button :disabled="readonly" link type="primary" v-if="scope.row.type!=1" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['dialogue:intention:edit']">修改</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-form-item>
          <el-form-item v-else label="下一步">
            <el-select v-model="formData.action" :disabled="readonly || enableHangup  || enableTransfer" clearable
             placeholder="请选择" @change="changeNextTrigger">
              <el-option label="指定节点" :value="1"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item v-if="formData.action === 1" >
            <el-select v-model="formData.targetFlowId" :disabled="readonly || enableHangup  || enableTransfer" clearable
             placeholder="请选择目标节点" >
              <el-option
                  v-for="node in nodeList"
                  :key="node.id"
                  :label="node.nodeName"
                  :value="node.id"
                />
            </el-select>
          </el-form-item>
          <!-- 高级配置 -->
          <el-form-item label="高级配置">
            <el-checkbox :disabled="readonly" :true-value="1" :false-value="0" v-model="formData.enableHangup" @change="enableHangupChoice" >是否挂断</el-checkbox>
          </el-form-item>
          <el-form-item v-if="formData.enableHangup" >
            <el-select v-model="formData.hangupMode" style="width: 240px;" placeholder="请选择挂断方式" :disabled="readonly">
              <el-option label="回复话术后挂机" :value="1" />
              <el-option label="直接挂机" :value="0" />
            </el-select>
          </el-form-item>
          <el-form-item >
            <el-checkbox :true-value="1" :false-value="0" :disabled="readonly || enableHangup" v-model="formData.enableTransfer"  @change="enableTransferChoice" >是否转人工</el-checkbox>
          </el-form-item>

          <el-form-item v-if="formData.enableTransfer">
            <el-select :disabled="readonly || enableHangup"  v-model="formData.transferType" style="width: 240px;" placeholder="转接方式">
              <el-option label="固定坐席号码" :value="1" />
              <el-option label="坐席组" :value="2" />
            </el-select>
          </el-form-item>
          <el-form-item v-if="formData.enableTransfer && formData.transferType === 1">
            <el-input maxlength="256"
              :disabled="readonly"
              v-model="formData.transferNumber"
              placeholder="请输入坐席号码"
            />
          </el-form-item>
          <el-form-item v-if="formData.enableTransfer && formData.transferType === 2">
            <el-select :disabled="readonly"  v-model="formData.agentGroupId" style="width: 240px;" placeholder="请选择坐席组">
            </el-select>
          </el-form-item>
          <el-form-item  v-if="formData.nodeType != 3" >
            <el-checkbox :true-value="1" :false-value="0" :disabled="readonly || enableHangup || enableTransfer" v-model="formData.enableMatchKnowledge" >匹配知识库</el-checkbox>
            <el-select :disabled="readonly || enableHangup || enableTransfer" v-if="formData.enableMatchKnowledge" clearable
            v-model="formData.matchKnowledgeIds" style="margin-left:20px;width: 240px;" placeholder="请选择知识库" multiple>
              <el-option label="全选" :value="-1"/>
              <el-option v-for="item in knowledgeList" :key="item.id" :label="item.name" :value="item.id"></el-option>
            </el-select>
          </el-form-item>

          <el-form-item  v-if="formData.nodeType != 3">
            <el-checkbox :true-value="1" :false-value="0" :disabled="readonly || enableHangup || enableTransfer" v-model="formData.enableIgnoreReply" >忽略用户回复</el-checkbox>
            <el-select :disabled="readonly || enableHangup || enableTransfer" v-if="formData.enableIgnoreReply"  v-model="formData.ignoreReplyType" style="margin-left:20px;width: 240px;" placeholder="请选择忽略方式">
              <el-option label="忽略用户回复" :value="0"/>
              <el-option label="忽略用户除拒绝外的所有回复" :value="1"/>
              <el-option label="都不忽略" :value="2"/>
            </el-select>
          </el-form-item>
          <el-form-item >
            <el-checkbox :disabled="readonly" :true-value="1" :false-value="0" v-model="formData.enableSendSms" >发送短信</el-checkbox>
            <el-select :disabled="readonly" v-if="formData.enableSendSms"  v-model="formData.smsTemplateId" style="margin-left:20px;width: 240px;" placeholder="请选择短信模板">
            </el-select>
          </el-form-item>

          <el-form-item >
            <el-checkbox  v-model="enableNodeLabel" :disabled="readonly">自定义标签</el-checkbox>
            <el-input :disabled="readonly" v-if="enableNodeLabel" v-model="formData.nodeLabel" style="margin-left:20px;width: 240px;" placeholder="请输入自定义标签"/>
          </el-form-item>

          <el-form-item >
            <el-checkbox :disabled="readonly"  v-model="enableIntentionLevel" >设置意向等级</el-checkbox>
            <el-select :disabled="readonly" v-if="enableIntentionLevel"  v-model="formData.levelName" style="margin-left:20px;width: 240px;" placeholder="请选择意向等级">
              <el-option v-for="item in levelList" :key="item.level" :label="`${item.level}-${item.desc}`" :value="item.level"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </div>

      <!-- 底部操作按钮 -->
      <template #footer>
        <div class="drawer-footer">
          <el-button @click="handleClose">取消</el-button>
          <el-button :disabled="readonly" type="primary" @click="handleSave">保存</el-button>
        </div>
      </template>
    </el-drawer>
    <add-intention :title="intentionTitle" :open="open" :call-template-id="callTemplateId" :form-data="intentionForm" @cancel="cancelAdd" @submit="submitAdd"/>
  </div>
</template>

<script setup>
import { ref,  watch } from 'vue'
import addIntention from "../../intention/addIntention.vue"
import {  updateFlow} from '@/api/dialogue/flow'
import {listAllIntention, getIntention} from '@/api/dialogue/intention'
import {getIntentionLevelList} from '@/api/dialogue/level'
import {getKnowledgeAllbyCallTemplateId} from '@/api/dialogue/knowledge'
import {getNodeList} from '@/api/dialogue/flow'
import { add as uploadFile } from '@/api/tool/localStorage'
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  nodeId: {
    type: Number,
    default: null
  },
  nodeData:{
    type: Object,
    default:{}
  },
  title:{
    type: String,
    default: ''
  },
  readonly:{
    type: Boolean,
    default: false
  }
})
const { proxy } = getCurrentInstance()
const id = ref(null)
const callTemplateId = ref(null)
const emit = defineEmits(['update:visible', 'save'])
const intentionIds=ref([])
const intentionList=ref([])
const levelList=ref([])
const knowledgeList=ref([])
const loading=ref(false)
const enableHangup = ref(false)
const enableTransfer = ref(false)
const enableNodeLabel=ref(false)
const enableIntentionLevel=ref(false)
const nodeList = ref([])
const verbalList = ref([])
const open = ref(false)
const intentionTitle = ref("")
const intentionForm=ref({})
// 表单数据
const formData = ref({
  id: null,
  nodeName: '',
  verbalContent: '',
  verbalType: 0,
  enableHangup: 0,
  hangupMode:null,
  enableTransfer:0,
  transferNumber:null,
  transferType:null,
  enableInterrupt:0,
  enableMatchKnowledge:0,
  matchKnowledgeIds:null,
  enableIgnoreReply:0,
  ignoreReplyType:2,
  enableSendSms:0,
  smsTemplateId:null,
  nodeLabel:null,
  transferAgentGroupId:null,
  intentionIds:null,
  verbalFileList:[],
  fileId:null,
})
const rules = {
  nodeName: [
    { required: true, message: '请输入节点名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 10 个字符', trigger: 'blur' }
  ],
  verbalContent: [
    { required: true, message: '请输入话术', trigger: 'change' },
    { max: 200, message: '话术不能超过200个字符', trigger: 'blur' }
  ],
}
// 监听节点id变化
watch(() => props.nodeData, (value) => {
  changeNodeData(value)
}, { immediate: true })

function changeNodeData(val){
  formData.value = val
  console.log('props',val)
  enableHangup.value = 1===val.enableHangup
  enableNodeLabel.value = (val.nodeLabel && true)
  console.log(enableNodeLabel.value)
  enableIntentionLevel.value = (val.levelName && true)
  callTemplateId.value = val.callTemplateId
  getIntentionList(val.callTemplateId, val.intentionIds)
  getTemplateIntentionLevelList(val.callTemplateId)
  getTemplateNodeList(val.callTemplateId)
  getTemplateKnowledgeList(val.callTemplateId)
  intentionIds.value = val.intentionIds
  if (val.verbalList) {
    verbalList.value = val.verbalList.map(s=>{
      if (s.verbalFileName) {
        s.verbalFileList=[{name: s.verbalFileName}]
      }else{
        s.verbalFileList=[]
      }
      return s;
    })
  }else{
    verbalList.value = [{}]
  }
  if(val.nodeType===3 && val.targetFlowId){
    formData.value.action = 1
  }
}
function getIntentionList(callTemplateId, intentionIds) {
  if (!callTemplateId) {
    return;
  }
  loading.value = true
  listAllIntention( callTemplateId ).then(res => {
    res = res.data
    intentionList.value = res
    loading.value = false
    nextTick(() => {
      intentionList.value.forEach(intention => {
        console.log(intention.id,intentionIds)
        if (intentionIds && intentionIds.includes(intention.id)) {
          console.log('enter')
          proxy.$refs["intentionRef"].toggleRowSelection(intention)
        }
      })
    })
  })
}
function getTemplateIntentionLevelList(callTemplateId){
  if (!callTemplateId) {
    return;
  }
  getIntentionLevelList(callTemplateId).then(res=>{
    res = res.data
    levelList.value = res
  })
}
function getTemplateKnowledgeList(callTemplateId){
  if (!callTemplateId) {
    return;
  }
  getKnowledgeAllbyCallTemplateId(callTemplateId).then(res=>{
    res = res.data
    knowledgeList.value = res
  })
}
function cancelAdd(){
  open.value = false
}
function submitAdd(){
  open.value = false
  loading.value = true
  let id = callTemplateId.value || props.callTemplateId
  getIntentionList(id,  intentionIds.value)
}
/** 修改按钮操作 */
function handleUpdate(row) {
  const _id = row.id  
  getIntention(_id).then(response => {
    intentionForm.value = response.data
    open.value = true
    intentionTitle.value = "修改意图分支"
  })
}
function getTemplateNodeList(callTemplateId){
  if (!callTemplateId) {
    return;
  }
  getNodeList(callTemplateId).then(res=>{
    res = res.data
    nodeList.value = res
  })
}
// 多选框选中数据
function handleSelectionChange(selection) {
  intentionIds.value = selection.map(item => item.id)
}
function selectIntention(row){
  return ![1].includes(row.type)
}
function verbalFormBeforeUpload(file) {
  let isRightSize = file.size / 1024 / 1024 < 10
  if (!isRightSize) {
    proxy.$modal.msgError('文件大小超过 10MB')
    return false
  }
  const isWAV =  /\.wav$/i.test(file.name);

  if (!isWAV) {
      proxy.$modal.msgError('只能上传 WAV 文件!');
      return false;
  }
  return true
}

function requestUpload(options){
    console.log(options)
    let index = options.data.index
    const {  file  } = options;
    let data = new FormData()
    data.append("file", file, options.file.name)
    uploadFile(data).then(res => {
      if (res.code=='200') {
        verbalList.value[index].fileId = res.data
      }
    })
}
// 关闭抽屉
const handleClose = () => {
  emit('update:visible', false)
}
function changeNextTrigger(val){
  enableHangup.value = val===5
  enableTransfer.value = val===4
}
function enableHangupChoice(val){
  enableHangup.value = val===1
}
function enableTransferChoice(val){
  enableTransfer.value = val===1
}
// 保存
const handleSave = () => {
  formData.value.intentionIds = intentionIds.value
  formData.value.verbalList = verbalList.value
  updateFlow(formData.value).then(res=>{
    console.log(res);
    if (res.code===200) {
      emit('save', res.data)
      handleClose()
      
    }else{
    }
  })
  
}
</script>

<style lang="scss" scoped>
 
</style>
