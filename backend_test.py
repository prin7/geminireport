import requests
import sys
import json
from datetime import datetime

class CMDEAPITester:
    def __init__(self, base_url="https://marketing-coach-1.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.student_token = None
        self.admin_token = None
        self.student_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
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
                self.test_results.append({"test": name, "status": "PASS", "details": f"Status: {response.status_code}"})
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"Response: {response.text[:200]}")
                self.test_results.append({"test": name, "status": "FAIL", "details": f"Expected {expected_status}, got {response.status_code}. Response: {response.text[:100]}"})

            return success, response.json() if success and response.content else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.test_results.append({"test": name, "status": "ERROR", "details": str(e)})
            return False, {}

    def test_student_login(self, first_name="Test", last_name="Student"):
        """Test student login and get token"""
        success, response = self.run_test(
            "Student Login",
            "POST",
            "auth/student-login",
            200,
            data={"first_name": first_name, "last_name": last_name, "group": "Test Group"}
        )
        if success and 'token' in response:
            self.student_token = response['token']
            self.student_id = response.get('id')
            print(f"Student ID: {self.student_id}")
            return True
        return False

    def test_admin_login(self, email="princia@cmde.fr", password="Princia2026!"):
        """Test admin login and get token"""
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/admin-login",
            200,
            data={"email": email, "password": password}
        )
        if success and 'token' in response:
            self.admin_token = response['token']
            return True
        return False

    def test_auth_me_student(self):
        """Test /auth/me endpoint with student token"""
        if not self.student_token:
            return False
        
        success, response = self.run_test(
            "Get Student Profile",
            "GET",
            "auth/me",
            200,
            headers={"Authorization": f"Bearer {self.student_token}"}
        )
        return success

    def test_auth_me_admin(self):
        """Test /auth/me endpoint with admin token"""
        if not self.admin_token:
            return False
        
        success, response = self.run_test(
            "Get Admin Profile",
            "GET",
            "auth/me",
            200,
            headers={"Authorization": f"Bearer {self.admin_token}"}
        )
        return success

    def test_save_response(self):
        """Test saving a student response"""
        if not self.student_token:
            return False
        
        success, response = self.run_test(
            "Save Response",
            "POST",
            "responses",
            200,
            data={
                "screen_id": "TEST_SCREEN",
                "bloc": 1,
                "theme": "Test Theme",
                "response_type": "text",
                "content": "This is a test response"
            },
            headers={"Authorization": f"Bearer {self.student_token}"}
        )
        return success

    def test_get_my_responses(self):
        """Test getting student's own responses"""
        if not self.student_token:
            return False
        
        success, response = self.run_test(
            "Get My Responses",
            "GET",
            "responses/mine",
            200,
            headers={"Authorization": f"Bearer {self.student_token}"}
        )
        return success

    def test_agree_rules(self):
        """Test agreeing to anti-ChatGPT rules"""
        if not self.student_token:
            return False
        
        success, response = self.run_test(
            "Agree Rules",
            "POST",
            "responses/agree-rules",
            200,
            headers={"Authorization": f"Bearer {self.student_token}"}
        )
        return success

    def test_admin_get_students(self):
        """Test admin getting students list"""
        if not self.admin_token:
            return False
        
        success, response = self.run_test(
            "Admin Get Students",
            "GET",
            "admin/students",
            200,
            headers={"Authorization": f"Bearer {self.admin_token}"}
        )
        return success

    def test_admin_get_responses(self):
        """Test admin getting all responses"""
        if not self.admin_token:
            return False
        
        success, response = self.run_test(
            "Admin Get Responses",
            "GET",
            "admin/responses",
            200,
            headers={"Authorization": f"Bearer {self.admin_token}"}
        )
        return success

    def test_admin_export_csv(self):
        """Test admin CSV export"""
        if not self.admin_token:
            return False
        
        url = f"{self.base_url}/admin/export/csv"
        headers = {"Authorization": f"Bearer {self.admin_token}"}
        
        print(f"\n🔍 Testing Admin Export CSV...")
        self.tests_run += 1
        
        try:
            response = requests.get(url, headers=headers)
            success = response.status_code == 200
            
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                print(f"Content-Type: {response.headers.get('content-type', 'N/A')}")
                self.test_results.append({"test": "Admin Export CSV", "status": "PASS", "details": f"Status: {response.status_code}"})
            else:
                print(f"❌ Failed - Expected 200, got {response.status_code}")
                self.test_results.append({"test": "Admin Export CSV", "status": "FAIL", "details": f"Expected 200, got {response.status_code}"})
            
            return success
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.test_results.append({"test": "Admin Export CSV", "status": "ERROR", "details": str(e)})
            return False

    def test_buddy_students(self):
        """Test getting students for buddy feedback"""
        if not self.student_token:
            return False
        
        success, response = self.run_test(
            "Get Buddy Students",
            "GET",
            "buddy/students",
            200,
            headers={"Authorization": f"Bearer {self.student_token}"}
        )
        return success

    def test_api_root(self):
        """Test API root endpoint"""
        success, response = self.run_test(
            "API Root",
            "GET",
            "",
            200
        )
        return success

    def test_bulk_responses(self):
        """Test bulk save responses endpoint"""
        if not self.student_token:
            return False
        
        success, response = self.run_test(
            "Bulk Save Responses",
            "POST",
            "responses/bulk",
            200,
            data={
                "responses": [
                    {
                        "screen_id": "TEST_SCREEN_1",
                        "bloc": 1,
                        "theme": "Test Theme",
                        "response_type": "text",
                        "content": "First test response"
                    },
                    {
                        "screen_id": "TEST_SCREEN_2",
                        "bloc": 2,
                        "theme": "Test Theme 2",
                        "response_type": "slider",
                        "content": "3"
                    }
                ]
            },
            headers={"Authorization": f"Bearer {self.student_token}"}
        )
        return success

    def test_ai_evaluate(self):
        """Test AI evaluation endpoint"""
        if not self.student_token:
            return False
        
        success, response = self.run_test(
            "AI Evaluate Response",
            "POST",
            "ai/evaluate",
            200,
            data={
                "screen_id": "TEST_AI_SCREEN",
                "bloc": 1,
                "theme": "Test Theme",
                "response_type": "text",
                "content": "This is a test response for AI evaluation"
            },
            headers={"Authorization": f"Bearer {self.student_token}"}
        )
        return success

    def test_get_my_evaluations(self):
        """Test getting AI evaluations"""
        if not self.student_token:
            return False
        
        success, response = self.run_test(
            "Get My AI Evaluations",
            "GET",
            "ai/evaluations/mine",
            200,
            headers={"Authorization": f"Bearer {self.student_token}"}
        )
        return success

    def test_generate_student_summary(self):
        """Test generating AI student summary (admin only)"""
        if not self.admin_token or not self.student_id:
            return False
        
        success, response = self.run_test(
            "Generate Student Summary",
            "POST",
            f"admin/student-summary/{self.student_id}",
            200,
            headers={"Authorization": f"Bearer {self.admin_token}"}
        )
        
        if success and response:
            print(f"Summary generated: {response.get('summary', {}).get('profil_global', 'N/A')[:100]}...")
        
        return success

    def test_get_student_summary(self):
        """Test getting stored student summary (admin only)"""
        if not self.admin_token or not self.student_id:
            return False
        
        success, response = self.run_test(
            "Get Student Summary",
            "GET",
            f"admin/student-summary/{self.student_id}",
            200,
            headers={"Authorization": f"Bearer {self.admin_token}"}
        )
        return success

    def test_get_all_summaries(self):
        """Test getting all student summaries (admin only)"""
        if not self.admin_token:
            return False
        
        success, response = self.run_test(
            "Get All Summaries",
            "GET",
            "admin/all-summaries",
            200,
            headers={"Authorization": f"Bearer {self.admin_token}"}
        )
        return success

def main():
    print("🚀 Starting CMDE E-Learning API Tests")
    print("=" * 50)
    
    # Setup
    tester = CMDEAPITester()
    timestamp = datetime.now().strftime('%H%M%S')
    
    # Test API root
    tester.test_api_root()
    
    # Test student authentication flow
    print("\n📚 Testing Student Authentication...")
    if not tester.test_student_login(f"TestStudent{timestamp}", "User"):
        print("❌ Student login failed, stopping student tests")
        return 1
    
    tester.test_auth_me_student()
    
    # Test admin authentication flow
    print("\n👩‍🏫 Testing Admin Authentication...")
    if not tester.test_admin_login():
        print("❌ Admin login failed, stopping admin tests")
        return 1
    
    tester.test_auth_me_admin()
    
    # Test student functionality
    print("\n📝 Testing Student Functionality...")
    tester.test_agree_rules()
    tester.test_save_response()
    tester.test_get_my_responses()
    tester.test_buddy_students()
    
    # Test new endpoints
    print("\n🤖 Testing New API Endpoints...")
    tester.test_bulk_responses()
    tester.test_ai_evaluate()
    tester.test_get_my_evaluations()
    
    # Test admin functionality
    print("\n📊 Testing Admin Functionality...")
    tester.test_admin_get_students()
    tester.test_admin_get_responses()
    tester.test_admin_export_csv()
    
    # Test NEW AI Summary functionality
    print("\n✨ Testing NEW AI Summary Functionality...")
    tester.test_generate_student_summary()
    tester.test_get_student_summary()
    tester.test_get_all_summaries()
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    # Print failed tests
    failed_tests = [t for t in tester.test_results if t["status"] != "PASS"]
    if failed_tests:
        print("\n❌ Failed Tests:")
        for test in failed_tests:
            print(f"  - {test['test']}: {test['details']}")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())