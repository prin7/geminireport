import requests
import sys
from datetime import datetime

class CMDEAPITester:
    def __init__(self, base_url="https://marketing-coach-1.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.student_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json()
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    print(f"   Response: {response.text[:200]}")
                except:
                    pass
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_students_list_api(self):
        """Test GET /api/auth/students-list returns 20 sorted students"""
        success, response = self.run_test(
            "Students List API",
            "GET",
            "auth/students-list",
            200
        )
        if success:
            students = response
            if len(students) == 20:
                print(f"   ✅ Correct number of students: {len(students)}")
                # Check if sorted by last_name
                last_names = [s.get('last_name', '') for s in students]
                if last_names == sorted(last_names):
                    print(f"   ✅ Students sorted alphabetically by last name")
                    # Check for specific students mentioned in requirements
                    amar_lina = any(s.get('first_name') == 'Lina' and s.get('last_name') == 'Amar' for s in students)
                    bakari_ivan = any(s.get('first_name') == 'Ivan' and s.get('last_name') == 'Bakari' for s in students)
                    if amar_lina and bakari_ivan:
                        print(f"   ✅ Required test students found: AMAR Lina, BAKARI Ivan")
                        return True, students
                    else:
                        print(f"   ❌ Required test students not found")
                else:
                    print(f"   ❌ Students not sorted alphabetically")
            else:
                print(f"   ❌ Expected 20 students, got {len(students)}")
        return False, []

    def test_student_login(self, first_name, last_name):
        """Test student login via dropdown selection"""
        success, response = self.run_test(
            f"Student Login - {first_name} {last_name}",
            "POST",
            "auth/student-login",
            200,
            data={"first_name": first_name, "last_name": last_name, "group": "CMDE B3"}
        )
        if success and 'token' in response:
            self.token = response['token']
            self.student_id = response.get('id')
            print(f"   ✅ Token received and stored")
            return True, response
        return False, {}

    def test_admin_login(self):
        """Test admin login with credentials from requirements"""
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/admin-login",
            200,
            data={"email": "princia@cmde.fr", "password": "Princia2026!"}
        )
        if success and 'token' in response:
            admin_token = response['token']
            print(f"   ✅ Admin token received")
            return True, admin_token
        return False, None

    def test_student_responses_flow(self):
        """Test student response saving flow"""
        if not self.token:
            print("❌ No student token available for response testing")
            return False

        # Test saving a response
        success, response = self.run_test(
            "Save Student Response",
            "POST",
            "responses",
            200,
            data={
                "screen_id": "ACCUEIL_BIENVENUE",
                "bloc": 0,
                "theme": "Accueil",
                "response_type": "welcome",
                "content": "Test response content"
            }
        )
        if success:
            # Test getting responses
            success2, responses = self.run_test(
                "Get Student Responses",
                "GET",
                "responses/mine",
                200
            )
            if success2:
                print(f"   ✅ Retrieved {len(responses)} responses")
                return True
        return False

    def test_auth_me_endpoint(self):
        """Test /auth/me endpoint with student token"""
        if not self.token:
            print("❌ No token available for /auth/me testing")
            return False

        success, response = self.run_test(
            "Auth Me Endpoint",
            "GET",
            "auth/me",
            200
        )
        if success and response.get('role') == 'student':
            print(f"   ✅ User info retrieved: {response.get('first_name')} {response.get('last_name')}")
            return True
        return False

    def test_api_root(self):
        """Test API root endpoint"""
        success, response = self.run_test(
            "API Root",
            "GET",
            "",
            200
        )
        if success and 'message' in response:
            print(f"   ✅ API message: {response['message']}")
            return True
        return False

def main():
    print("🚀 Starting CMDE API Testing - Iteration 5 (UX Redesign)")
    print("=" * 60)
    
    tester = CMDEAPITester()
    
    # Test 1: API Root
    print("\n📋 BASIC API TESTS")
    tester.test_api_root()
    
    # Test 2: Students List API (critical for dropdown login)
    print("\n📋 STUDENT LOGIN SYSTEM TESTS")
    students_success, students_list = tester.test_students_list_api()
    
    if not students_success:
        print("❌ Students list API failed - cannot proceed with login tests")
        return 1
    
    # Test 3: Student Login (using AMAR Lina as specified in requirements)
    login_success, student_data = tester.test_student_login("Lina", "Amar")
    
    if not login_success:
        print("❌ Student login failed - cannot proceed with authenticated tests")
        return 1
    
    # Test 4: Auth Me endpoint
    tester.test_auth_me_endpoint()
    
    # Test 5: Student response flow
    print("\n📋 STUDENT RESPONSE SYSTEM TESTS")
    tester.test_student_responses_flow()
    
    # Test 6: Admin Login
    print("\n📋 ADMIN SYSTEM TESTS")
    admin_success, admin_token = tester.test_admin_login()
    
    if admin_success:
        print("   ✅ Admin login working correctly")
    
    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 FINAL RESULTS")
    print(f"Tests passed: {tester.tests_passed}/{tester.tests_run}")
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"Success rate: {success_rate:.1f}%")
    
    if success_rate >= 90:
        print("🎉 Backend API tests PASSED - Ready for frontend testing")
        return 0
    else:
        print("⚠️  Some backend tests failed - Review issues before frontend testing")
        return 1

if __name__ == "__main__":
    sys.exit(main())