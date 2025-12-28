import request from '@/utils/request'

// 查询租户套餐表列表
export function listPackage(query) {
  return request({
    url: '/api/org/package/list',
    method: 'get',
    params: query
  })
}

// 查询可用租户套餐表列表
export function listEnablePackage() {
  return request({
    url: '/api/org/package/enable/list',
    method: 'get',
  })
}

// 查询租户套餐表详细
export function getPackage(id) {
  return request({
    url: '/api/org/package/' + id,
    method: 'get'
  })
}

// 新增租户套餐表
export function addPackage(data) {
  return request({
    url: '/api/org/package',
    method: 'post',
    data: data
  })
}

// 修改租户套餐表
export function updatePackage(data) {
  return request({
    url: '/api/org/package',
    method: 'put',
    data: data
  })
}

// 删除租户套餐表
export function delPackage(id) {
  return request({
    url: '/api/org/package/' + id,
    method: 'delete'
  })
}
