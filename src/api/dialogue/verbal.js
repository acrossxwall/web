import request from '@/utils/request'

// 查询话术列表
export function listVerbal(query) {
  return request({
    url: '/api/dialogue/verbal/list',
    method: 'get',
    params: query
  })
}

// 查询话术详细
export function getVerbal(id) {
  return request({
    url: '/api/dialogue/verbal/' + id,
    method: 'get'
  })
}

// 新增话术
export function addVerbal(data) {
  return request({
    url: '/api/dialogue/verbal',
    method: 'post',
    data: data
  })
}

// 修改话术
export function updateVerbal(data) {
  return request({
    url: '/api/dialogue/verbal',
    method: 'put',
    data: data
  })
}

// 删除话术
export function delVerbal(id) {
  return request({
    url: '/api/dialogue/verbal/' + id,
    method: 'delete'
  })
}

export function importVerbal(data){
  return request({
    url: '/api/dialogue/verbal/import',
    method: 'post',
    data: data
  })
}
