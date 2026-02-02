// src/stores/user.js
import { defineStore } from 'pinia';
import userApi from '../api/user';

export const useUserStore = defineStore('user', {
    state: () => ({
        users: [],
        currentUser: null,
    }),
    actions: {
        // 获取所有用户
        async fetchUsers() {
            try {
                this.users = await userApi.list();
            } catch (error) {
                console.error('获取用户列表失败:', error);
                throw error;
            }
        },
        // 获取单个用户
        async fetchUserById(id) {
            try {
                this.currentUser = await userApi.getById(id);
            } catch (error) {
                console.error('获取用户详情失败:', error);
                throw error;
            }
        },
        // 创建用户
        async createUser(data) {
            try {
                const user = await userApi.create(data);
                this.users.push(user);
                return user;
            } catch (error) {
                console.error('创建用户失败:', error);
                throw error;
            }
        },
        // 更新用户
        async updateUser(id, data) {
            try {
                const user = await userApi.update(id, data);
                const index = this.users.findIndex(item => item.id === id);
                if (index !== -1) {
                    this.users[index] = user;
                }
                return user;
            } catch (error) {
                console.error('更新用户失败:', error);
                throw error;
            }
        },
        // 删除用户
        async deleteUser(id) {
            try {
                await userApi.delete(id);
                this.users = this.users.filter(item => item.id !== id);
            } catch (error) {
                console.error('删除用户失败:', error);
                throw error;
            }
        },
    },
});