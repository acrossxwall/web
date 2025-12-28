<template>
  <div class="global-settings-container">
    <div class="settings-content" :class="{ loading: saveLoading }">
      <el-form
        ref="settingsFormRef"
        :model="settingsForm"
        :rules="settingsRules"
        label-width="150px"
        class="settings-form"
        :disabled="readonly"
      >
        <!-- 全局打断设置 -->
        <el-form-item label="打断设置">
          <div class="setting-item">
            <el-switch
              v-model="settingsForm.interrupt.enabled"
            />
            <span class="setting-description">允许用户在AI说话过程中进行打断</span>
          </div>
        </el-form-item>
        
        <el-form-item v-if="settingsForm.interrupt.enabled" class="function-wrapper">
          <div class="function-area">
            <el-form-item
              label="前多少秒不能打断"
              prop="interrupt.seconds"
            >
              <div class="setting-item">
                <el-input-number
                  v-model="settingsForm.interrupt.seconds"
                  :min="0"
                  :max="60"
                  :step="1"
                  placeholder="请输入秒数"
                  style="width: 200px"
                />
                <span class="form-tip">秒（0-60秒，0表示立即允许打断）</span>
              </div>
            </el-form-item>
          </div>
        </el-form-item>

        <!-- 全局交互设置 -->
        <el-form-item label="交互设置">
          <div class="setting-item">
            <el-switch
              v-model="settingsForm.interaction.enabled"
              @change="handleInteractionChange"
            />
            <span class="setting-description">限制单次通话的最大交互轮次和时长</span>
          </div>
        </el-form-item>
        
        <el-form-item v-if="settingsForm.interaction.enabled" class="function-wrapper">
          <div class="function-area">
            <el-form-item
              label="最大交互轮次"
              prop="interaction.maxInteractiveCount"
            >
              <el-input-number
                v-model="settingsForm.interaction.maxInteractiveCount"
                :min="1"
                :max="50"
                :step="1"
                placeholder="请输入最大交互轮次"
                style="width: 200px"
              />
              <span class="form-tip">轮次（1-50轮）</span>
            </el-form-item>
            
            <el-form-item
              label="最大通话时长"
              prop="interaction.maxDuration"
            >
              <el-input-number
                v-model="settingsForm.interaction.maxDuration"
                :min="1"
                :max="60"
                :step="1"
                placeholder="请输入最大通话时长"
                style="width: 200px"
              />
              <span class="form-tip">分钟（1-60分钟）</span>
            </el-form-item>
            
            <el-form-item
              label="触发后话术"
              prop="interaction.verbalFileText"
            >
              <el-input
                v-model="settingsForm.interaction.verbalFileText"
                type="textarea"
                :rows="3"
                placeholder="请输入触发后回复的话术内容"
                style="width: 400px"
              />
            </el-form-item>
            <el-form-item label="上传录音">
                <el-upload ref="verbalForm" :file-list="settingsForm.interaction.verbalFileList"  action="#"
                    :before-upload="verbalFormBeforeUpload" 
                    :on-success="successInteractionUpload"
                    :http-request="requestUpload" :limit="1" accept=".wav">
                    <el-button  type="primary" >点击上传</el-button>
                </el-upload>
            </el-form-item>
            <el-form-item
              label="触发后动作"
              prop="interaction.interactionAction"
            >
              <el-radio-group v-model="settingsForm.interaction.interactionAction">
                <el-radio :value="1">挂断通话</el-radio>
                <el-radio :value="0">跳转指定节点</el-radio>
              </el-radio-group>
            </el-form-item>
            
            <el-form-item
              v-if="settingsForm.interaction.interactionAction === 0"
              label="跳转节点"
              prop="interaction.targetFlowId"
            >
              <el-select
                v-model="settingsForm.interaction.targetFlowId"
                placeholder="请选择要跳转的节点"
                style="width: 300px"
                filterable
                clearable
              >
                <el-option
                  v-for="node in nodeList"
                  :key="node.id"
                  :label="node.nodeName"
                  :value="node.id"
                />
              </el-select>
            </el-form-item>
          </div>
        </el-form-item>

        <!-- 全局无应答设置 -->
        
        <el-form-item label="无应答设置">
          <div class="setting-item">
            <el-switch
              v-model="settingsForm.noReply.enabled"
              @change="handleNoResponseChange"
            />
            <span class="setting-description">检测并处理用户长时间无应答的情况</span>
          </div>
        </el-form-item>
        
        <el-form-item v-if="settingsForm.noReply.enabled" class="function-wrapper">
          <div class="function-area">
            <el-form-item
              label="最大无应答轮次"
              prop="noReply.maxNoreplyCount"
            >
              <el-input-number
                v-model="settingsForm.noReply.maxNoreplyCount"
                :min="1"
                :max="10"
                :step="1"
                placeholder="请输入最大轮次"
                style="width: 200px"
              />
              <span class="form-tip">轮次（1-10轮，默认3轮）</span>
            </el-form-item>
            <el-form-item
              label="最大无应答时长"
              prop="noReply.maxNoreplySeconds"
            >
              <el-input-number
                v-model="settingsForm.noReply.maxNoreplySeconds"
                :min="1"
                :max="60"
                :step="1"
                placeholder="请输入最大无应答时长"
                style="width: 200px"
              />
              <span class="form-tip">秒（1-60秒）</span>
            </el-form-item>
            <el-form-item
              label="无应答话术"
              prop="noReply.verbalFileText"
            >
              <el-input
                v-model="settingsForm.noReply.verbalFileText"
                type="textarea"
                :rows="3"
                placeholder="请输入无应答后回复的话术内容"
                style="width: 400px"
              />
            </el-form-item>
            <el-form-item label="上传录音">
                <el-upload ref="verbalForm" :file-list="settingsForm.noReply.verbalFileList"  action="#"
                    :before-upload="verbalFormBeforeUpload" 
                    :on-success="successNoReplyUpload"
                    :http-request="requestUpload" :limit="1" accept=".wav">
                    <el-button  type="primary" >点击上传</el-button>
                </el-upload>
            </el-form-item>
            <el-form-item
              label="无应答动作"
              prop="noReply.noreplyAction"
            >
              <el-radio-group v-model="settingsForm.noReply.noreplyAction">
                <el-radio :value="1">挂断通话</el-radio>
                <el-radio :value="0">跳转指定节点</el-radio>
              </el-radio-group>
            </el-form-item>
            
            <el-form-item
              v-if="settingsForm.noReply.noreplyAction === 0"
              label="跳转节点"
              prop="noReply.targetFlowId"
            >
              <el-select
                v-model="settingsForm.noReply.targetFlowId"
                placeholder="请选择要跳转的节点"
                style="width: 300px"
                filterable
                clearable
              >
                <el-option
                  v-for="node in nodeList"
                  :key="node.id"
                  :label="node.nodeName"
                  :value="node.id"
                />
              </el-select>
            </el-form-item>
          </div>
        </el-form-item>
        <el-form-item label="兜底设置">
          <div class="setting-item">
            <el-switch
              v-model="settingsForm.defaultVerbal.enabled"
              @change="handleDefaultVerbalChange"
            />
            <span class="setting-description">未识别时兜底话术设置</span>
          </div>
        </el-form-item>
        <el-form-item v-if="settingsForm.defaultVerbal.enabled" class="function-wrapper">
          <div class="function-area">
            <el-form-item
              label="配置话术"
              prop="defaultVerbal.verbalFileText"
            >
              <el-input
                v-model="settingsForm.defaultVerbal.verbalFileText"
                type="textarea"
                :rows="3"
                placeholder="请输入触发后回复的话术内容"
                style="width: 400px"
              />
            </el-form-item>
            <el-form-item label="上传录音">
                <el-upload ref="verbalForm" :file-list="settingsForm.defaultVerbal.verbalFileList"  action="#"
                    :before-upload="verbalFormBeforeUpload" 
                    :on-success="successDefaultVerbalUpload"
                    :http-request="requestUpload" :limit="1" accept=".wav">
                    <el-button  type="primary" >点击上传</el-button>
                </el-upload>
            </el-form-item>
            <el-form-item
              label="无应答动作"
              prop="defaultVerbal.defaultAction"
            >
              <el-radio-group v-model="settingsForm.defaultVerbal.defaultAction">
                <el-radio :value="1">挂断通话</el-radio>
                <el-radio :value="0">跳转指定节点</el-radio>
              </el-radio-group>
            </el-form-item>
            
            <el-form-item
              v-if="settingsForm.defaultVerbal.defaultAction === 0"
              label="跳转节点"
              prop="defaultVerbal.targetFlowId"
            >
              <el-select
                v-model="settingsForm.defaultVerbal.targetFlowId"
                placeholder="请选择要跳转的节点"
                style="width: 300px"
                filterable
                clearable
              >
                <el-option
                  v-for="node in nodeList"
                  :key="node.id"
                  :label="node.nodeName"
                  :value="node.id"
                />
              </el-select>
            </el-form-item>
          </div>
        </el-form-item>
        <!-- 全局TTS配置 -->
        <el-form-item label="TTS配置">
          <div class="setting-item">
            <el-switch
              v-model="settingsForm.tts.enabled"
              @change="handleTtsChange"
            />
            <span class="setting-description">配置文本转语音的相关参数</span>
          </div>
        </el-form-item>
        
        <el-form-item v-if="settingsForm.tts.enabled" class="function-wrapper">
          <div class="function-area">
            <el-form-item
              label="TTS引擎"
              prop="tts.engine"
            >
              <el-select
                v-model="settingsForm.tts.engine"
                placeholder="请选择TTS引擎"
                style="width: 300px"
              >
                <el-option
                  v-for="engine in ttsEngines"
                  :key="engine.value"
                  :label="engine.label"
                  :value="engine.value"
                />
              </el-select>
            </el-form-item>
            
            <el-form-item
              label="语音类型"
              prop="tts.voiceType"
            >
              <el-select
                v-model="settingsForm.tts.voiceType"
                placeholder="请选择语音类型"
                style="width: 300px"
              >
                <el-option
                  v-for="voice in voiceTypes"
                  :key="voice.value"
                  :label="voice.label"
                  :value="voice.value"
                />
              </el-select>
            </el-form-item>
            
            <el-form-item
              label="语速"
              prop="tts.speed"
            >
              <el-slider
                v-model="settingsForm.tts.speed"
                :min="0.5"
                :max="2.0"
                :step="0.1"
                :show-tooltip="true"
                style="width: 300px"
            />
            <span class="form-tip">0.5x - 2.0x</span>
          </el-form-item>
          
          <el-form-item
            label="音量"
            prop="tts.volume"
          >
            <el-slider
              v-model="settingsForm.tts.volume"
              :min="0"
              :max="100"
              :step="1"
              :show-tooltip="true"
              style="width: 300px"
            />
            <span class="form-tip">0% - 100%</span>
          </el-form-item>
          
          <el-form-item
            label="音调"
            prop="tts.pitch"
          >
            <el-slider
              v-model="settingsForm.tts.pitch"
              :min="0.5"
              :max="2.0"
              :step="0.1"
              :show-tooltip="true"
              style="width: 300px"
            />
            <span class="form-tip">0.5x - 2.0x</span>
          </el-form-item>
        </div>
      </el-form-item>
      <!-- 全局nlu配置 -->
        <el-form-item label="nlu配置">
          <div class="setting-item">
            <el-switch
              v-model="settingsForm.nlu.enabled"
              @change="handleNluChange"
            />
            <span class="setting-description">nlu绑定配置</span>
          </div>
        </el-form-item>
        <el-form-item v-if="settingsForm.nlu.enabled" class="function-wrapper">
          <div class="function-area">
            <el-form-item
              label="匹配阈值"
              prop="nlu.threshold"
            >
              <el-input-number
                v-model="settingsForm.nlu.threshold"
                :min="0"
                :max="1" 
                :step="0.1"
                placeholder="请输入匹配阈值"
                style="width: 200px"
              />
              <span class="form-tip">匹配阈值（0-1）</span>
            </el-form-item>
            <el-form-item
              label="绑定nlu模型"
              prop="nlu.modelName"
            >
              <el-select
                v-model="settingsForm.nlu.modelName"
                placeholder="请选择要nlu模型"
                style="width: 300px"
                filterable
                clearable
              >
                <el-option
                  v-for="model in nluModelInfo"
                  :key="model.name"
                  :label="model.name"
                  :value="model.name"
                />
              </el-select>
            </el-form-item>
          </div>
        </el-form-item>

        <!-- 高级设置 -->
        <el-form-item label="高级配置">
          <div class="setting-item">
            <el-switch
              v-model="settingsForm.advanced.enabled"
              @change="handleAdvancedChange"
              disabled
            />
            <span class="setting-description">启用静音检测、情绪识别等高级功能</span>
          </div>
        </el-form-item>
        
        <el-form-item v-if="settingsForm.advanced.enabled" class="function-wrapper">
          <div class="function-area">
            <el-form-item
              label="静音检测"
              prop="advanced.silenceDetection"
            >
              <el-switch
                v-model="settingsForm.advanced.silenceDetection"
              />
              <span class="form-tip">检测用户静音状态</span>
            </el-form-item>
            
            <el-form-item
              v-if="settingsForm.advanced.silenceDetection"
              label="静音阈值"
              prop="advanced.silenceThreshold"
            >
              <el-input-number
                v-model="settingsForm.advanced.silenceThreshold"
                :min="1"
                :max="10"
                :step="0.5"
                placeholder="请输入静音阈值"
                style="width: 200px"
              />
              <span class="form-tip">秒（1-10秒）</span>
            </el-form-item>
            
            <el-form-item
              label="情绪识别"
              prop="advanced.emotionRecognition"
            >
              <el-switch
                v-model="settingsForm.advanced.emotionRecognition"
              />
              <span class="form-tip">识别用户情绪状态</span>
            </el-form-item>
            
            <el-form-item
              label="智能降噪"
              prop="advanced.noiseReduction"
            >
              <el-switch
                v-model="settingsForm.advanced.noiseReduction"
              />
              <span class="form-tip">自动降低背景噪音</span>
            </el-form-item>
          </div>
        </el-form-item>

      </el-form>
    </div>

    <!-- 固定在右下角的操作按钮 -->
    <div class="floating-actions" v-if="!readonly">
      <el-button type="primary" :disabled="readonly" @click="handleSave" :loading="saveLoading" class="action-btn">
        <el-icon><Check /></el-icon>
        保存设置
      </el-button>
      <el-button @click="handleTest" class="action-btn">
        <el-icon><VideoPlay /></el-icon>
        测试tts
      </el-button>
    </div>

    <!-- 测试配置对话框 -->
    <el-dialog
      v-model="testDialogVisible"
      title="测试TTS配置"
      width="600px"
      :close-on-click-modal="false"
      class="test-dialog"
    >
      <div class="test-content">
        <el-form :model="testForm" label-width="120px">
          <el-form-item label="测试话术">
            <el-input
              v-model="testForm.text"
              type="textarea"
              :rows="4"
              placeholder="请输入要测试的话术内容"
            />
          </el-form-item>
          <el-form-item label="TTS引擎">
            <el-select v-model="testForm.engine" placeholder="请选择TTS引擎">
              <el-option
                v-for="engine in ttsEngines"
                :key="engine.value"
                :label="engine.label"
                :value="engine.value"
              />
            </el-select>
          </el-form-item>
        </el-form>
        
        <div class="test-controls">
          <el-button type="primary" @click="startTest" :loading="testLoading">
            <el-icon><VideoPlay /></el-icon>
            开始测试
          </el-button>
          <el-button @click="stopTest" :disabled="!isPlaying">
            <el-icon><VideoPause /></el-icon>
            停止测试
          </el-button>
        </div>
        
        <div v-if="testResult" class="test-result">
          <el-alert
            :title="testResult.success ? '测试成功' : '测试失败'"
            :type="testResult.success ? 'success' : 'error'"
            :description="testResult.message"
            show-icon
          />
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup name="GlobalSettings">
import { ref, reactive, onMounted } from 'vue'
import { add as uploadFile } from '@/api/tool/localStorage'
import { ElMessage } from 'element-plus'
import {
  Check,
  VideoPlay,
  VideoPause
} from '@element-plus/icons-vue'
import {getNodeList} from '@/api/dialogue/flow'
import {
  getGlobalSettings,
  saveGlobalSettings,
  testTtsConfig,
  getTtsEngines,
  getVoiceTypes,
  getNluModelListInfo,
} from '@/api/dialogue/global'
const readonly=ref(false)
const props = defineProps({
  callTemplateId:{
    type: Number
  },
  templateReadonly: {
    type: Boolean,
    default: false,
  }
})
// 表单引用
const settingsFormRef = ref()

// 保存加载状态
const saveLoading = ref(false)

// 测试相关
const testDialogVisible = ref(false)
const testLoading = ref(false)
const isPlaying = ref(false)
const testForm = reactive({
  text: '您好，欢迎使用智能客服系统，请问有什么可以帮助您的吗？',
  engine: ''
})
const testResult = ref(null)

// 设置表单数据
const settingsForm = reactive({
  callTemplateId:null,
  interrupt: {
    enabled: false,
    seconds: 15
  },
  interaction: {
    enabled: false,
    maxInteractiveCount: 10,
    maxDuration: 10,
    verbalFileText: '已达到最大交互轮次/通话时长，即将结束通话。',
    interactionAction: 1,
    targetFlowId: '',
    verbalFileList:[],
    fileId: null,
    fileName: null
  },
  noReply: {
    enabled: false,
    maxNoreplyCount: 3,
    maxNoreplySeconds: 10,
    verbalFileText: '您长时间未回应，即将结束通话。',
    noreplyAction: 1,
    targetFlowId: null,
    verbalFileList:[],
    fileId: null,
    fileName: null
  },
  defaultVerbal:{
    enabled: false,
    verbalFileText: '您长时间未回应，请问您在停么？',
    fileId: null,
    defaultAction: 1,
    targetFlowId: null,
    verbalFileList:[],
    fileName: null
  },
  tts: {
    enabled: false,
    engine: 'aliyun',
    voiceType: 'female',
    speed: 1.0,
    volume: 80,
    pitch: 1.0
  },
  nlu:{
    enabled: false,
    threshold: 0.5,
    modelName: ''
  },
  advanced: {
    enabled: false,
    silenceDetection: false,
    silenceThreshold: 3,
    emotionRecognition: false,
    noiseReduction: false
  }
})

// 下拉选项数据
const ttsEngines = ref([])
const voiceTypes = ref([])
const nodeList = ref([])
const nluModelInfo = ref([])
// 表单验证规则
const settingsRules = {
  'interrupt.seconds': [
    { required: true, message: '请输入不能打断的秒数', trigger: 'blur' }
  ],
  'interaction.maxInteractiveCount': [
    { required: true, message: '请输入最大交互轮次', trigger: 'blur' }
  ],
  'interaction.maxDuration': [
    { required: true, message: '请输入最大通话时长', trigger: 'blur' }
  ],
  'interaction.verbalFileText': [
    { required: true, message: '请输入触发后话术', trigger: 'blur' }
  ],
  'interaction.interactionAction': [
    { required: true, message: '请选择触发后动作', trigger: 'change' }
  ],
  'interaction.targetFlowId': [
    { 
      required: true, 
      message: '请输入跳转节点ID', 
      trigger: 'blur',
      validator: (rule, value, callback) => {
        if (settingsForm.interaction.interactionAction === 0 && !value) {
          callback(new Error('请输入跳转节点ID'))
        } else {
          callback()
        }
      }
    }
  ],
  'noReply.maxNoreplyCount': [
    { required: true, message: '请输入最大无应答轮次', trigger: 'blur' }
  ],
  'noReply.maxNoreplySeconds': [
    { required: true, message: '请输入最大无应答时长', trigger: 'blur' }
  ],
  'noReply.verbalFileText': [
    { required: true, message: '请输入无应答话术', trigger: 'blur' }
  ],
  'noReply.noreplyAction': [
    { required: true, message: '请选择无应答动作', trigger: 'change' }
  ],
  'noReply.targetFlowId': [
    { 
      required: true, 
      message: '请输入跳转节点ID', 
      trigger: 'blur',
      validator: (rule, value, callback) => {
        if (settingsForm.noReply.noreplyAction === 0 && !value) {
          callback(new Error('请输入跳转节点ID'))
        } else {
          callback()
        }
      }
    }
  ],
  'defaultVerbal.verbalFileText': [
    { required: true, message: '请输入无应答话术', trigger: 'blur' }
  ],
  'defaultVerbal.noreplyAction': [
    { required: true, message: '请选择无应答动作', trigger: 'change' }
  ],
  'defaultVerbal.targetFlowId': [
    { 
      required: true, 
      message: '请输入跳转节点ID', 
      trigger: 'blur',
      validator: (rule, value, callback) => {
        if (settingsForm.noReply.noreplyAction === 0 && !value) {
          callback(new Error('请输入跳转节点ID'))
        } else {
          callback()
        }
      }
    }
  ],
  'tts.engine': [
    { required: true, message: '请选择TTS引擎', trigger: 'change' }
  ],
  'nlu.threshold': [
    { required: true, message: '请输入nlu匹配阈值', trigger: 'blur' }
  ],
  'nlu.modelName': [
    { required: true, message: '请选择nlu模型', trigger: 'change' }
  ],
  'advanced.silenceThreshold': [
    { required: true, message: '请输入静音阈值', trigger: 'blur' }
  ]
}


// 处理交互设置变化
const handleInteractionChange = (value) => {
  if (!value) {
    settingsForm.interaction.maxInteractiveCount = 10
    settingsForm.interaction.maxDuration = 30
    settingsForm.interaction.verbalFileText = '已达到最大交互轮次/通话时长，即将结束通话。'
    settingsForm.interaction.interactionAction = 'hangup'
    settingsForm.interaction.targetFlowId = ''
  }
}

// 处理无应答设置变化
const handleNoResponseChange = (value) => {
  if (!value) {
    settingsForm.noReply.maxNoreplyCount = 3
    settingsForm.noReply.maxNoreplySeconds = 30
    settingsForm.noReply.verbalFileText = '检测到您长时间未回应，即将结束通话。'
    settingsForm.noReply.noreplyAction = 'hangup'
    settingsForm.noReply.targetFlowId = ''
  }
}

const handleDefaultVerbalChange= (value)=>{
  if (!value) {
    settingsForm.defaultVerbal.content = ''
  }
}

// 处理TTS设置变化
const handleTtsChange = (value) => {
  if (!value) {
    settingsForm.tts.engine = 'aliyun'
    settingsForm.tts.voiceType = 'female'
    settingsForm.tts.speed = 1.0
    settingsForm.tts.volume = 80
    settingsForm.tts.pitch = 1.0
  }
}

const handleNluChange = value =>{
  if (!value) {

  }
}

// 处理高级设置变化
const handleAdvancedChange = (value) => {
  if (!value) {
    settingsForm.advanced.silenceDetection = false
    settingsForm.advanced.silenceThreshold = 3
    settingsForm.advanced.emotionRecognition = false
    settingsForm.advanced.noiseReduction = false
  }
}

// 保存设置
const handleSave = async () => {
  try {
    await settingsFormRef.value.validate()
    
    saveLoading.value = true
    let id = props.callTemplateId || settingsForm.id
    settingsForm.callTemplateId = id
    
    // 保存设置
    await saveGlobalSettings(settingsForm)
    
    ElMessage.success('设置保存成功！')
    
  } catch (error) {
    console.error('保存设置失败：', error)
    //ElMessage.error(error.message || '保存设置失败，请重试')
  } finally {
    saveLoading.value = false
  }
}
 
// 测试配置
const handleTest = () => {
  testDialogVisible.value = true
  testResult.value = null
}

// 开始测试
const startTest = async () => {
  if (!testForm.text.trim()) {
    ElMessage.warning('请输入测试话术内容')
    return
  }
  
  testLoading.value = true
  isPlaying.value = true
  
  try {
    // 调用TTS测试API
    const response = await testTtsConfig({
      text: testForm.text,
      engine: testForm.engine,
      config: settingsForm.tts
    })
    
    testResult.value = {
      success: true,
      message: response.message || 'TTS测试成功，语音播放正常'
    }
    
    ElMessage.success('测试完成')
    
  } catch (error) {
    testResult.value = {
      success: false,
      message: 'TTS测试失败：' + (error.message || '未知错误')
    }
    
    ElMessage.error('测试失败')
  } finally {
    testLoading.value = false
  }
}

// 停止测试
const stopTest = () => {
  isPlaying.value = false
  testResult.value = null
  ElMessage.info('测试已停止')
}

// 加载设置数据
const loadSettings = async (callTemplateId) => {
  let id = callTemplateId || props.callTemplateId
  readonly.value = props.templateReadonly
  try {
    // 并行加载所有数据
    const [settingsResponse, 
    //enginesResponse, voicesResponse, 
      nodesResponse, nluModelInfoResponse
     ] = await Promise.all([
      getGlobalSettings(id),
      //getTtsEngines(),
      //getVoiceTypes(),
      getNodeList(id),
      getNluModelListInfo()
    ])
    console.log(settingsResponse.data)
    let buildData = settingsResponse.data;
    if (buildData.noReply.fileName) {
      buildData.noReply.verbalFileList=[{name: buildData.noReply.fileName}]
    }else{
      buildData.noReply.verbalFileList=[]
    }
    if (buildData.interaction.fileName) {
      buildData.interaction.verbalFileList=[{name: buildData.interaction.fileName}]
    }else{
      buildData.interaction.verbalFileList=[]
    }
    if (buildData.defaultVerbal.fileName) {
      buildData.defaultVerbal.verbalFileList=[{name: buildData.defaultVerbal.fileName}]
    }else{
      buildData.defaultVerbal.verbalFileList=[]
    }
    // 更新设置表单
    Object.assign(settingsForm, buildData);
    console.log(settingsForm)
    // 更新下拉选项
    // if (enginesResponse.data) {
    //   ttsEngines.value = enginesResponse.data
    // }
    
    // if (voicesResponse.data) {
    //   voiceTypes.value = voicesResponse.data
    // }
    
    if (nodesResponse.data) {
      nodeList.value = nodesResponse.data
    }
    
    // 设置默认测试引擎
    // if (ttsEngines.value.length > 0 && !testForm.engine) {
    //   testForm.engine = ttsEngines.value[0].value
    // }
    if (nluModelInfoResponse && nluModelInfoResponse.data) {
      nluModelInfo.value = nluModelInfoResponse.data
    }
    
  } catch (error) {
    // console.error('加载设置失败：', error)
    // ElMessage.error('加载设置失败，使用默认配置')
    
    // 设置默认的下拉选项
    ttsEngines.value = [
      { label: '阿里云TTS', value: 'aliyun' },
      { label: '腾讯云TTS', value: 'tencent' },
      { label: '百度云TTS', value: 'baidu' },
      { label: '讯飞TTS', value: 'xunfei' },
      { label: '微软TTS', value: 'microsoft' }
    ]
    
    voiceTypes.value = [
      { label: '女声', value: 'female' },
      { label: '男声', value: 'male' },
      { label: '童声', value: 'child' }
    ]
    
    // 设置默认测试引擎
    if (ttsEngines.value.length > 0) {
      testForm.engine = ttsEngines.value[0].value
    }
    
  }
}

function requestUpload(options){
    console.log(options)
    const {  file  } = options;
    let data = new FormData()
    let cb = options.onSuccess
    data.append("file", file, options.file.name)
    uploadFile(data).then(res => {
      if (res.code=='200') {
        cb(res.data)
      }
    })
}
function successInteractionUpload(res){
  settingsForm.interaction.fileId = res
  console.log('res',res)
}
function successNoReplyUpload(res){
  settingsForm.noReply.fileId = res
  console.log('res',res)    
}
function successDefaultVerbalUpload(res){
  settingsForm.defaultVerbal.fileId = res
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

// 组件挂载时加载数据
onMounted(() => {
  loadSettings()
})
function changeTemplateId(value){
  settingsForm.id=value
 loadSettings(value)
}
watch(() => props.callTemplateId, value => changeTemplateId(value))
watch(()=> props.templateReadonly, value => {readonly.value=value})
</script>

<style lang="scss" scoped>
.global-settings-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
  overflow: hidden;

  .settings-header {
    background: white;
    padding: 20px 20px 16px 20px;
    border-bottom: 1px solid #e4e7ed;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
    flex-shrink: 0;

    .header-title {
      display: flex;
      align-items: center;
      font-size: 18px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 8px;

      .el-icon {
        margin-right: 12px;
        color: #409eff;
        font-size: 20px;
      }
    }

    .header-description {
      color: #909399;
      font-size: 14px;
      line-height: 1.5;
    }
  }

  .settings-content {
    flex: 1;
    padding: 20px;
    overflow-y: auto;
    background: white;
    position: relative;
    
    &.loading {
      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(255, 255, 255, 0.8);
        z-index: 10;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      
      &::after {
        content: '保存中...';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 11;
        color: #409eff;
        font-size: 16px;
        font-weight: 500;
      }
    }

          .settings-form {
        max-width: 900px;
        margin: 0 auto;

        .el-form-item {
          margin-bottom: 24px;
          
          .el-form-item__label {
            font-weight: 500;
            color: #303133;
          }

          .setting-item {
            display: flex;
            align-items: center;
            gap: 16px;

            .setting-description {
              color: #606266;
              font-size: 14px;
              line-height: 1.4;
              flex: 1;
              font-weight: 500;
            }
          }

          // 功能区域包装器样式
          .function-wrapper {
            margin-top: 16px;
            
            .el-form-item__content {
              padding: 0;
            }
          }
          
          // 功能区域样式优化
          .function-area {          
            margin-left: 0;
            padding-left: 0;
            
            .el-form-item {
              margin-bottom: 20px;
              
              .el-form-item__label {
                color: #606266;
                font-weight: 500;
                font-size: 13px;
              }
              
              .el-input-number,
              .el-select,
              .el-textarea,
              .el-slider {
                .el-input__inner,
                .el-textarea__inner {
                  font-size: 13px;
                }
              }
              
              .el-radio-group {
                .el-radio {
                  .el-radio__label {
                    font-size: 13px;
                    color: #606266;
                  }
                }
              }
            }
          }
        }

      .form-tip {
        margin-left: 12px;
        color: #909399;
        font-size: 12px;
        line-height: 1.4;
      }

      .el-divider {
        margin: 30px 0 20px 0;
        border-top: 1px solid #e4e7ed;

        .el-divider__text {
          display: flex;
          align-items: center;
          font-weight: 600;
          color: #303133;
          font-size: 16px;
          background: white;
          padding: 0 16px;

          .el-icon {
            margin-right: 10px;
            color: #409eff;
            font-size: 18px;
          }
        }
      }

      // 开关样式优化
      .el-switch {
        margin-right: 12px;
        
        .el-switch__label {
          font-weight: 600;
          color: #303133;
          font-size: 14px;
        }
      }

      // 数字输入框样式
      .el-input-number {
        .el-input__inner {
          border-radius: 6px;
        }
      }

      // 滑块样式
      .el-slider {
        .el-slider__runway {
          background-color: #e4e7ed;
        }
        
        .el-slider__bar {
          background-color: #409eff;
        }
        
        .el-slider__button {
          border-color: #409eff;
        }
      }

      // 选择器样式
      .el-select {
        .el-input__inner {
          border-radius: 6px;
        }
      }

      // 文本域样式
      .el-textarea {
        .el-textarea__inner {
          border-radius: 6px;
          border-color: #dcdfe6;
          
          &:focus {
            border-color: #409eff;
          }
        }
      }

      // 单选组样式
      .el-radio-group {
        .el-radio {
          margin-right: 24px;
          
          .el-radio__label {
            color: #606266;
            font-weight: 500;
          }
        }
      }
    }
  }

  // 固定在右下角的操作按钮
  .floating-actions {
    position: fixed;
    bottom: 30px;
    right: 30px;
    display: flex;
    flex-direction: row;
    gap: 12px;
    z-index: 1000;
    
    .action-btn {
      padding: 10px 16px;
      font-weight: 500;
      border-radius: 6px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;
      min-width: 100px;
      
      &:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }
      
      .el-icon {
        margin-right: 6px;
      }
    }
  }
}

// 测试对话框样式
.test-dialog {
  :deep(.el-dialog__header) {
    background: #f8f9fa;
    border-bottom: 1px solid #e4e7ed;
    padding: 20px 24px;
    
    .el-dialog__title {
      font-weight: 600;
      color: #303133;
    }
  }
  
  :deep(.el-dialog__body) {
    padding: 24px;
  }
}

.test-content {
  padding: 20px 0;

  .el-form-item {
    margin-bottom: 20px;
    
    .el-form-item__label {
      font-weight: 500;
      color: #303133;
    }
  }

  .test-controls {
    margin: 24px 0;
    text-align: center;
    padding: 20px 0;
    border-top: 1px solid #f0f0f0;

    .el-button {
      margin: 0 8px;
      padding: 10px 20px;
      font-weight: 500;
      
      .el-icon {
        margin-right: 6px;
      }
    }
  }

  .test-result {
    margin-top: 24px;
    
    .el-alert {
      border-radius: 6px;
      
      .el-alert__title {
        font-weight: 500;
      }
    }
  }
}

// 响应式设计
@media (max-width: 1200px) {
  .global-settings-container {
    .settings-content {
      .settings-form {
        max-width: 100%;
      }
    }
  }
}

@media (max-width: 768px) {
  .global-settings-container {
    .settings-header {
      padding: 16px;
      
      .header-title {
        font-size: 16px;
        
        .el-icon {
          font-size: 18px;
        }
      }
      
      .header-description {
        font-size: 13px;
      }
    }
    
    .settings-content {
      padding: 16px;
      
      .settings-form {
        .el-form-item {
          margin-bottom: 20px;
        }
        
        .el-divider {
          margin: 30px 0 20px 0;
        }
      }
    }
  }
}

@media (max-width: 480px) {
  .global-settings-container {
    .settings-content {
      .settings-form {
        .el-form-item {
          .el-form-item__label {
            line-height: 1.4;
          }
        }
      }
    }
    
    .floating-actions {
      bottom: 20px;
      right: 20px;
      flex-direction: column;
      gap: 8px;
      
      .action-btn {
        min-width: 100px;
        padding: 8px 12px;
        font-size: 13px;
      }
    }
  }
}
</style>