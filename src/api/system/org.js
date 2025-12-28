import request from '@/utils/request'

// 查询租户列表
export function listOrg(query) {
  return request({
    url: '/api/system/org/list',
    method: 'get',
    params: query
  })
}

// 查询租户详细
export function getOrg(id) {
  return request({
    url: '/api/system/org/' + id,
    method: 'get'
  })
}

// 新增租户
export function addOrg(data) {
  return request({
    url: '/api/system/org',
    method: 'post',
    data: data
  })
}

// 修改租户
export function updateOrg(data) {
  return request({
    url: '/api/system/org',
    method: 'put',
    data: data
  })
}

// 删除租户
export function delOrg(id) {
  return request({
    url: '/api/system/org/' + id,
    method: 'delete'
  })
}

export function orgTreeSelect(){
  return request({
    url: '/api/system/org/all',
    method: 'get'
  })
}

export function listOrgUser(query){
  return request({
    url: '/api/system/org/users',
    method: 'get',
    params: query
  })
}


// 新增用户
export function addOrgUser(data) {
  return request({
    url: '/api/system/org/users',
    method: 'post',
    data: data
  })
}

// 修改用户
export function updateOrgUser(data) {
  return request({
    url: '/api/system/org/users',
    method: 'put',
    data: data
  })
}

// 用户状态修改
export function changeOrgStatus(id, status) {
  const data = {
    id: id,
    status
  }
  return request({
    url: '/api/system/org/changeStatus',
    method: 'put',
    data: data
  })
}