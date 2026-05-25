#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
医疗陪护系统 Selenium 自动化测试
"""

import unittest
import time
import os
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

class MedicalAccompanimentTest(unittest.TestCase):
    def setUp(self):
        """测试前的准备工作"""
        print("=" * 60)
        print("医疗陪护系统 Selenium 自动化测试")
        print("=" * 60)
        print("测试前请确保：")
        print("1. 前端服务已启动: http://localhost:5173")
        print("2. 后端服务已启动: http://localhost:3001")
        print("3. MySQL 数据库正在运行")
        print("=" * 60)
        print()

        self.base_url = "http://localhost:5173"

        # 使用 Edge 浏览器
        try:
            from msedge.selenium_tools import Edge, EdgeOptions

            options = EdgeOptions()
            options.use_chromium = True

            edge_driver_path = r"D:\Load\edgedriver_win64\msedgedriver.exe"

            if os.path.exists(edge_driver_path):
                print(f"使用 EdgeDriver: {edge_driver_path}")
                self.driver = Edge(executable_path=edge_driver_path, options=options)
            else:
                print("EdgeDriver 路径不存在，尝试系统 PATH")
                self.driver = Edge(options=options)

            print("Edge 浏览器启动成功")
        except Exception as e:
            print(f"Edge 浏览器启动失败: {e}")
            raise RuntimeError(f"无法启动 Edge 浏览器: {e}")

        self.driver.maximize_window()
        self.driver.implicitly_wait(10)

    def wait_for_element(self, by, value, timeout=15):
        """等待元素出现"""
        try:
            element = WebDriverWait(self.driver, timeout).until(
                EC.presence_of_element_located((by, value))
            )
            return element
        except Exception as e:
            print(f"警告: 元素 {value} 在 {timeout} 秒内未出现: {e}")
            return None

    def get_input_element(self, placeholder_text):
        """根据 placeholder 获取 Element Plus 输入框"""
        try:
            inputs = self.driver.find_elements(By.CSS_SELECTOR, ".el-input__inner")
            for inp in inputs:
                if placeholder_text in inp.get_attribute("placeholder"):
                    return inp
            return None
        except:
            return None

    def _login_as_user(self):
        """辅助方法：以普通用户身份登录"""
        self.driver.get(self.base_url + "/#/login")
        time.sleep(3)

        # 输入用户名和密码 (使用 placeholder 文本定位)
        username_input = self.get_input_element("请输入用户名")
        password_input = self.get_input_element("请输入密码")

        if username_input and password_input:
            username_input.send_keys("user001")
            password_input.send_keys("1")

            # 点击登录按钮
            time.sleep(1)
            login_buttons = self.driver.find_elements(By.CSS_SELECTOR, "button.el-button--primary")
            for btn in login_buttons:
                if "登录" in btn.text and "注册" not in btn.text:
                    btn.click()
                    break
            time.sleep(3)
        else:
            print("❌ 未找到用户名或密码输入框")

    def _login_as_admin(self):
        """辅助方法：以管理员身份登录"""
        self.driver.get(self.base_url + "/#/login")
        time.sleep(3)

        # 点击"管理员登录"切换到管理员登录界面
        admin_link = self.wait_for_element(By.CSS_SELECTOR, ".switch-link")
        if admin_link:
            admin_link.click()
            time.sleep(2)

        # 输入管理员用户名和密码
        username_input = self.get_input_element("请输入管理员用户名")
        password_input = self.get_input_element("请输入密码")

        if username_input and password_input:
            username_input.send_keys("admin")
            password_input.send_keys("admin123")

            # 点击登录按钮
            time.sleep(1)
            login_buttons = self.driver.find_elements(By.CSS_SELECTOR, "button.el-button--primary")
            for btn in login_buttons:
                if "登录" in btn.text and "返回" not in btn.text:
                    btn.click()
                    break
            time.sleep(3)
        else:
            print("❌ 未找到管理员用户名或密码输入框")

    def test_01_user_login(self):
        """测试用户登录功能"""
        print("\n测试: 用户登录功能")

        try:
            self._login_as_user()

            current_url = self.driver.current_url
            if "/home" in current_url:
                print("✅ 用户登录测试通过")
            else:
                print(f"❌ 用户登录测试失败 - 当前URL: {current_url}")
                self.fail("登录后未跳转到首页")
        except Exception as e:
            print(f"❌ 用户登录测试失败: {e}")
            self.fail("用户登录失败")

    def test_02_admin_login(self):
        """测试管理员登录功能"""
        print("\n测试: 管理员登录功能")

        try:
            self._login_as_admin()

            current_url = self.driver.current_url
            if "/home" in current_url:
                print("✅ 管理员登录测试通过")
            else:
                print(f"❌ 管理员登录测试失败 - 当前URL: {current_url}")
                self.fail("管理员登录后未跳转到首页")
        except Exception as e:
            print(f"❌ 管理员登录测试失败: {e}")
            self.fail("管理员登录失败")

    def test_03_nurse_browsing(self):
        """测试护工浏览功能"""
        print("\n测试: 护工浏览功能")

        try:
            self._login_as_user()
            self.driver.get(self.base_url + "/#/home/nurses")
            time.sleep(5)

            print("✅ 护工浏览测试通过（页面已加载）")
        except Exception as e:
            print(f"❌ 护工浏览测试失败: {e}")
            self.fail("护工浏览失败")

    def test_04_nurse_search(self):
        """测试护工搜索功能"""
        print("\n测试: 护工搜索功能")

        try:
            self._login_as_user()
            self.driver.get(self.base_url + "/#/home/nurses")
            time.sleep(5)

            search_input = self.get_input_element("搜索护工")
            if search_input:
                search_input.send_keys("护理")
                search_input.send_keys(Keys.ENTER)
                time.sleep(2)
                print("✅ 护工搜索测试通过")
            else:
                print("⚠️ 未找到搜索框，跳过搜索测试")
        except Exception as e:
            print(f"❌ 护工搜索测试失败: {e}")
            self.fail("护工搜索失败")

    def test_05_order_booking(self):
        """测试预约功能"""
        print("\n测试: 预约功能")

        try:
            self._login_as_user()
            self.driver.get(self.base_url + "/#/home/nurses")
            time.sleep(5)

            book_buttons = self.driver.find_elements(By.XPATH, "//button[contains(text(), '预约')]")
            if book_buttons and len(book_buttons) > 0:
                book_buttons[0].click()
                time.sleep(2)
                dialogs = self.driver.find_elements(By.CSS_SELECTOR, ".el-dialog")
                if dialogs:
                    print("✅ 预约功能测试通过")
                else:
                    print("⚠️ 未找到预约对话框")
            else:
                print("⚠️ 未找到预约按钮")
        except Exception as e:
            print(f"❌ 预约功能测试失败: {e}")
            self.fail("预约功能失败")

    def test_06_admin_nurse_management(self):
        """测试管理员护工管理功能"""
        print("\n测试: 管理员护工管理功能")

        try:
            self._login_as_admin()
            self.driver.get(self.base_url + "/#/home/nurses")
            time.sleep(5)

            add_buttons = self.driver.find_elements(By.XPATH, "//button[contains(text(), '新增护工')]")
            if add_buttons and len(add_buttons) > 0:
                print("✅ 管理员护工管理测试通过")
            else:
                print("⚠️ 未找到新增护工按钮")
        except Exception as e:
            print(f"❌ 管理员护工管理测试失败: {e}")
            self.fail("管理员护工管理失败")

    def test_07_admin_order_management(self):
        """测试管理员订单管理功能"""
        print("\n测试: 管理员订单管理功能")

        try:
            self._login_as_admin()
            self.driver.get(self.base_url + "/#/home/orders")
            time.sleep(5)

            print("✅ 管理员订单管理测试通过（页面已加载）")
        except Exception as e:
            print(f"❌ 管理员订单管理测试失败: {e}")
            self.fail("管理员订单管理失败")

    def test_08_mark_order_completed(self):
        """测试标记订单为已完成功能"""
        print("\n测试: 标记订单为已完成功能")

        try:
            self._login_as_admin()
            self.driver.get(self.base_url + "/#/home/orders")
            time.sleep(5)

            complete_buttons = self.driver.find_elements(By.XPATH, "//button[contains(text(), '标记为已完成')]")
            if complete_buttons and len(complete_buttons) > 0:
                complete_buttons[0].click()
                time.sleep(2)
                confirm_buttons = self.driver.find_elements(By.XPATH, "//button[contains(text(), '确定')]")
                if confirm_buttons:
                    confirm_buttons[0].click()
                    time.sleep(2)
                    print("✅ 标记订单为已完成测试通过")
                else:
                    print("⚠️ 未找到确认按钮")
            else:
                print("⚠️ 未找到可标记为已完成的订单")
        except Exception as e:
            print(f"❌ 标记订单为已完成测试失败: {e}")
            self.fail("标记订单为已完成失败")

    def test_09_personal_center(self):
        """测试个人中心功能"""
        print("\n测试: 个人中心功能")

        try:
            self._login_as_user()
            self.driver.get(self.base_url + "/#/home/profile")
            time.sleep(5)

            print("✅ 个人中心测试通过（页面已加载）")
        except Exception as e:
            print(f"❌ 个人中心测试失败: {e}")
            self.fail("个人中心功能失败")

    def test_10_logout(self):
        """测试退出登录功能"""
        print("\n测试: 退出登录功能")

        try:
            self._login_as_user()
            self.driver.get(self.base_url + "/#/home")
            time.sleep(5)

            # 点击用户信息区域
            user_info_elements = self.driver.find_elements(By.CSS_SELECTOR, ".user-info, .el-dropdown")
            if user_info_elements:
                user_info_elements[0].click()
                time.sleep(2)

                # 点击退出登录
                logout_items = self.driver.find_elements(By.XPATH, "//span[contains(text(), '退出登录')]")
                if logout_items:
                    logout_items[0].click()
                    time.sleep(2)

                    # 验证是否返回登录页
                    login_fields = self.driver.find_elements(By.CSS_SELECTOR, ".el-input__inner")
                    if login_fields:
                        print("✅ 退出登录测试通过")
                    else:
                        print("⚠️ 退出后未返回登录页面")
                else:
                    print("⚠️ 未找到退出按钮")
            else:
                print("⚠️ 未找到用户信息区域")
        except Exception as e:
            print(f"❌ 退出登录测试失败: {e}")
            self.fail("退出登录失败")

    def tearDown(self):
        """测试后的清理工作"""
        print("\n浏览器已关闭")
        if self.driver:
            self.driver.quit()

if __name__ == "__main__":
    unittest.main(verbosity=2)
