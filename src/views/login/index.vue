<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1 class="login-title">License Master</h1>
        <p class="login-subtitle">许可证管理系统</p>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="account" class="form-label">账户</label>
          <input
            id="account"
            v-model="form.account"
            type="text"
            class="form-input"
            :class="{ 'error': errors.account }"
            placeholder="请输入用户名或邮箱"
            @blur="validateField('account')"
            @input="clearError('account')"
          />
          <div v-if="errors.account" class="error-message">
            {{ errors.account }}
          </div>
        </div>

        <div class="form-group">
          <label for="password" class="form-label">密码</label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            class="form-input"
            :class="{ 'error': errors.password }"
            placeholder="请输入密码"
            @blur="validateField('password')"
            @input="clearError('password')"
            @keyup.enter="handleLogin"
          />
          <div v-if="errors.password" class="error-message">
            {{ errors.password }}
          </div>
        </div>

        <button
          type="submit"
          class="login-button"
          :disabled="loading"
        >
          <span v-if="loading" class="button-loading">
            <span class="spinner"></span>
            登录中...
          </span>
          <span v-else>登录</span>
        </button>

        <div v-if="loginError" class="login-error-message">
          {{ loginError }}
        </div>
      </form>

      <div class="login-footer">
        <p class="footer-text">© {{ currentYear }} License Master 系统</p>
        <p class="footer-text">如有账户问题，请联系系统管理员</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '@/api/index.js'

const router = useRouter()

// 表单数据
const form = reactive({
  account: '',
  password: ''
})

// 错误信息
const errors = reactive({
  account: '',
  password: ''
})

// 登录状态
const loading = ref(false)
const loginError = ref('')

// 当前年份
const currentYear = computed(() => new Date().getFullYear())

// 字段验证
const validateField = (field) => {
  let isValid = true
  
  if (field === 'account' || field === 'all') {
    if (!form.account.trim()) {
      errors.account = '账户不能为空'
      isValid = false
    } else {
      errors.account = ''
    }
  }
  
  if (field === 'password' || field === 'all') {
    if (!form.password) {
      errors.password = '密码不能为空'
      isValid = false
    } else {
      errors.password = ''
    }
  }
  
  return isValid
}

// 清除错误信息
const clearError = (field) => {
  if (errors[field]) {
    errors[field] = ''
  }
  loginError.value = ''
}

// 处理登录
const handleLogin = async () => {
  // 验证表单
  if (!validateField('all')) {
    return
  }
  
  // 设置加载状态
  loading.value = true
  loginError.value = ''
  
  try {
    // 调用API登录方法
    const res = await login({
      username: form.account,
      password: form.password
    });
    const token=res.token;
    // 如果登录成功，跳转到首页
    if (token!==null) {
        localStorage.setItem('token', token);
      router.push('/main/home')
    } else {
      // 根据API返回的错误信息显示
      loginError.value = result?.message || '登录失败，请检查账户和密码'
    }
  } catch (error) {
    // 处理API调用错误
    console.error('登录失败:', error)
    loginError.value = '登录请求失败，请检查网络连接'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20px;
}

.login-card {
  width: 100%;
  max-width: 420px;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  padding: 40px;
  transition: transform 0.3s ease;
}

.login-card:hover {
  transform: translateY(-5px);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-title {
  color: #2c3e50;
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 8px;
}

.login-subtitle {
  color: #7f8c8d;
  font-size: 16px;
  margin: 0;
}

.login-form {
  margin-bottom: 30px;
}

.form-group {
  margin-bottom: 22px;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  color: #34495e;
  font-weight: 500;
  font-size: 14px;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #e1e5e9;
  border-radius: 6px;
  font-size: 16px;
  transition: border-color 0.3s, box-shadow 0.3s;
  box-sizing: border-box;
}

.form-input:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.2);
}

.form-input.error {
  border-color: #e74c3c;
}

.form-input.error:focus {
  box-shadow: 0 0 0 3px rgba(231, 76, 60, 0.2);
}

.error-message {
  color: #e74c3c;
  font-size: 13px;
  margin-top: 6px;
  height: 18px;
}

.login-button {
  width: 100%;
  padding: 14px;
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s, transform 0.2s;
  margin-top: 10px;
}

.login-button:hover:not(:disabled) {
  background-color: #2980b9;
  transform: translateY(-2px);
}

.login-button:active:not(:disabled) {
  transform: translateY(0);
}

.login-button:disabled {
  background-color: #bdc3c7;
  cursor: not-allowed;
  transform: none;
}

.button-loading {
  display: flex;
  justify-content: center;
  align-items: center;
}

.spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 0.8s linear infinite;
  margin-right: 8px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.login-error-message {
  background-color: #fee;
  border-left: 4px solid #e74c3c;
  color: #c0392b;
  padding: 12px;
  border-radius: 4px;
  margin-top: 20px;
  font-size: 14px;
}

.login-footer {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #ecf0f1;
}

.footer-text {
  color: #95a5a6;
  font-size: 13px;
  margin: 5px 0;
}

@media (max-width: 480px) {
  .login-card {
    padding: 30px 20px;
  }
  
  .login-title {
    font-size: 24px;
  }
}
</style>