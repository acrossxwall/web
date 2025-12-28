import request from '@/utils/request'

// 查询黑名单库表列表
export function listBlack(query) {
  return request({
    url: '/api/call/black/list',
    method: 'get',
    params: query
  })
}

// 查询黑名单库表详细
export function getBlack(id) {
  return request({
    url: '/api/call/black/' + id,
    method: 'get'
  })
}

// 新增黑名单库表
export function addBlack(data) {
  return request({
    url: '/api/call/black',
    method: 'post',
    data: data
  })
}

// 修改黑名单库表
export function updateBlack(data) {
  return request({
    url: '/api/call/black',
    method: 'put',
    data: data
  })
}

// 删除黑名单库表
export function delBlack(id) {
  return request({
    url: '/api/call/black/' + id,
    method: 'delete'
  })
}
