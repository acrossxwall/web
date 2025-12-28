import request from '@/utils/request'

export function add(data) {
  return request({
    url: 'api/localStorage',
    headers: { "Content-Type": "multipart/form-data"},
    method: 'post',
    data
  })
}

export function del(ids) {
  return request({
    url: 'api/localStorage/',
    method: 'delete',
    data: ids
  })
}

export function edit(data) {
  return request({
    url: 'api/localStorage',
    method: 'put',
    data
  })
}
