import request from '@/utils/request'

// 获取全局设置
export function getGlobalSettings(id) {
  return request({
    url: '/api/dialogue/global/settings/'+id,
    method: 'get'
  })
}

// 保存全局设置
export function saveGlobalSettings(data) {
  return request({
    url: '/api/dialogue/global/settings',
    method: 'post',
    data: data
  })
}

// 更新全局设置
export function updateGlobalSettings(data) {
  return request({
    url: '/api/dialogue/global/settings',
    method: 'put',
    data: data
  })
}
 
// 测试TTS配置
export function testTtsConfig(data) {
  return request({
    url: '/api/dialogue/global/tts/test',
    method: 'post',
    data: data
  })
}

// 获取TTS引擎列表
export function getTtsEngines() {
  return request({
    url: '/api/dialogue/global/tts/engines',
    method: 'get'
  })
}

// 获取语音类型列表
export function getVoiceTypes() {
  return request({
    url: '/api/dialogue/global/tts/voice-types',
    method: 'get'
  })
}

// 验证配置有效性
export function validateGlobalConfig(data) {
  return request({
    url: '/api/dialogue/global/validate',
    method: 'post',
    data: data
  })
} 

export function getNluModelListInfo() {
  return request({
    url: '/api/dialogue/nlu/modelInfo',
    method: 'get'
  })
}