import request from '@/utils/request'

// 查询意向等级列表
export function listIntentionLevel(query) {
  return request({
    url: '/api/dialogue/intention/level/list',
    method: 'get',
    params: query
  })
}

// 查询意向等级详细
export function getIntentionLevel(id) {
  return request({
    url: '/api/dialogue/intention/level/' + id,
    method: 'get'
  })
}

// 新增意向等级
export function addIntentionLevel(data) {
  return request({
    url: '/api/dialogue/intention/level',
    method: 'post',
    data: data
  })
}

// 修改意向等级
export function updateIntentionLevel(data) {
  return request({
    url: '/api/dialogue/intention/level',
    method: 'put',
    data: data
  })
}

// 删除意向等级
export function delIntentionLevel(id) {
  return request({
    url: '/api/dialogue/intention/level/' + id,
    method: 'delete'
  })
}


// 查询模板意向等级
export function getIntentionLevelList(id) {
  return request({
    url: '/api/dialogue/intention/level/template/' + id,
    method: 'get'
  })
}

// 设置模板默认意向等级
export function setDefaultIntentionLevel(data) {
  return request({
    url: '/api/dialogue/intention/level/setDefaultLevel' ,
    method: 'post',
    data: data
  })
}

export function setIntentionLevelSort(data){
  return request({
    url: '/api/dialogue/intention/level/setSort' ,
    method: 'post',
    data: data
  })
}
