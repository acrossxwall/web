import request from '@/utils/request'

// 查询意图分支列表
export function listIntention(query) {
  return request({
    url: '/api/dialogue/intention/list',
    method: 'get',
    params: query
  })
}

// 查询意图分支详细
export function getIntention(id) {
  return request({
    url: '/api/dialogue/intention/' + id,
    method: 'get'
  })
}

// 新增意图分支
export function addIntention(data) {
  return request({
    url: '/api/dialogue/intention',
    method: 'post',
    data: data
  })
}

// 修改意图分支
export function updateIntention(data) {
  return request({
    url: '/api/dialogue/intention',
    method: 'put',
    data: data
  })
}

// 删除意图分支
export function delIntention(id) {
  return request({
    url: '/api/dialogue/intention/' + id,
    method: 'delete'
  })
}

export function listAllIntention(callTemplateId){
  return request({
    url: '/api/dialogue/intention/callTemplateId/' + callTemplateId,
    method: 'get',
  })
}
