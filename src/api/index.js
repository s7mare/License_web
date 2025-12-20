// api/user.js
import request from '@/utils/request';




// 用户登录

export function login(data){
  return request.post('user/login',data);
}

export function userInfo(){
  return request.get('user/userInfo')
}

// 用户管理

export function insertUser(data){
  return request.post('user/insert',data);

};
export function updateUser(data){
  return request.post('user/update',data);
}
export function deleteBatchUser(data){
  return request.post('user/deleteBatch',data);
}
export function pageUser(data){
  return request.get('user/page',{params:data});
};

export function countUser(){
  return request.get('user/count');
};

// 系统管理

export function insertSystem(data){
  return request.post('system/insert',data);
};

export function updateSystem(data){
  return request.post('system/update',data);
};

export function deleteBatchSystem(data){
  return request.post('system/deleteBatch',data);
};

export function pageSystem(data){
  return request.get('system/page',{params:data}
  );
};

export function selectSystemById(id){
  return request.get(`system/selectById/${id}`);
};

export function countSystem(){
  return request.get('system/count');
};
// 许可证管理
export function insertLicense(data){
  return request.post('param/insert',data);
}

export function updateLicense(data){
  return request.post('param/update',data);
}

export function deleteBatchLicense(data){
  return request.post('param/deleteBatch',data);
};

export function pageLicense(data){
  return request.get('param/pageInfo',{params:data});
};

//返回公钥文件byte数组
export function genPublicKey(params){
  return request.get('param/genPublicKey', { params, responseType: 'blob' });
};

//返回许可证byte数组
export function generateLicense(data){
  return request.post('param/generate', data, { responseType: 'blob' });
};

export function selectLicenseById(id){
  return request.get(`param/selectById/${id}`);
};

//公司信息管理
export function insertCompany(data){
  return request.post('company/insert',data);
};
export function updateCompany(data){
  return request.post('company/update',data);
};
export function deleteBatchCompany(data){
  return request.post('company/deleteBatch',data);
};
export function pageCompany(data){
  return request.get('company/page',{params:data});
};
export function selectCompanyById(id){
  return request.get(`company/selectById/${id}`);
};

export function countCompany(){
  return request.get('company/count');
}

// 生成记录管理
export function pageGenRecord(data){
  return request.get('genRecord/page',{params:data})
}

// 根据记录id下载许可证文件
export function downloadLicenseByRecordId(id){
  return request.get(`genRecord/download/${id}`, { responseType: 'blob' });

}

export function getCleanDays(){
  return request.get('genRecord/cleanDays');
}


