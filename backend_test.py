#!/usr/bin/env python3
"""
Backend API Testing for THE CANDIDATE - Nigeria Edition
Tests all backend APIs with realistic Nigerian data
"""

import requests
import json
import sys
from datetime import datetime
from typing import Dict, Any, Optional

# Get backend URL from frontend .env
def get_backend_url():
    try:
        with open('/app/frontend/.env', 'r') as f:
            for line in f:
                if line.startswith('EXPO_PUBLIC_BACKEND_URL='):
                    base_url = line.split('=')[1].strip()
                    return f"{base_url}/api"
        return "https://electnaija.preview.emergentagent.com/api"
    except:
        return "https://electnaija.preview.emergentagent.com/api"

BASE_URL = get_backend_url()

class TestResults:
    def __init__(self):
        self.results = []
        self.passed = 0
        self.failed = 0
    
    def add_result(self, test_name: str, passed: bool, details: str = ""):
        self.results.append({
            'test': test_name,
            'passed': passed,
            'details': details,
            'timestamp': datetime.now().isoformat()
        })
        if passed:
            self.passed += 1
        else:
            self.failed += 1
    
    def print_summary(self):
        print(f"\n{'='*60}")
        print(f"TEST SUMMARY")
        print(f"{'='*60}")
        print(f"Total Tests: {len(self.results)}")
        print(f"Passed: {self.passed}")
        print(f"Failed: {self.failed}")
        print(f"Success Rate: {(self.passed/len(self.results)*100):.1f}%" if self.results else "0%")
        
        if self.failed > 0:
            print(f"\n{'='*60}")
            print(f"FAILED TESTS:")
            print(f"{'='*60}")
            for result in self.results:
                if not result['passed']:
                    print(f"❌ {result['test']}")
                    if result['details']:
                        print(f"   Details: {result['details']}")
        
        print(f"\n{'='*60}")
        print(f"ALL TEST RESULTS:")
        print(f"{'='*60}")
        for result in self.results:
            status = "✅" if result['passed'] else "❌"
            print(f"{status} {result['test']}")
            if result['details']:
                print(f"   {result['details']}")

def make_request(method: str, endpoint: str, data: Dict[Any, Any] = None, params: Dict[str, str] = None) -> tuple:
    """Make HTTP request and return (success, response_data, status_code, error_msg)"""
    url = f"{BASE_URL}{endpoint}"
    
    try:
        if method.upper() == 'GET':
            response = requests.get(url, params=params, timeout=30)
        elif method.upper() == 'POST':
            response = requests.post(url, json=data, timeout=30)
        elif method.upper() == 'PUT':
            response = requests.put(url, json=data, timeout=30)
        elif method.upper() == 'DELETE':
            response = requests.delete(url, timeout=30)
        else:
            return False, None, 0, f"Unsupported method: {method}"
        
        try:
            response_data = response.json()
        except:
            response_data = response.text
        
        return response.status_code < 400, response_data, response.status_code, None
        
    except requests.exceptions.ConnectionError:
        return False, None, 0, "Connection error - backend server may not be running"
    except requests.exceptions.Timeout:
        return False, None, 0, "Request timeout"
    except Exception as e:
        return False, None, 0, str(e)

def test_utility_endpoints(results: TestResults):
    """Test utility endpoints first as they don't require authentication"""
    print("Testing Utility Endpoints...")
    
    # Test GET /api/states
    success, data, status_code, error = make_request('GET', '/states')
    if success and isinstance(data, dict) and 'states' in data:
        states = data['states']
        if 'Lagos' in states and 'Kano' in states and 'FCT' in states and len(states) == 37:
            results.add_result("GET /api/states", True, f"Retrieved {len(states)} Nigerian states")
        else:
            results.add_result("GET /api/states", False, f"Invalid states data: {len(states) if isinstance(states, list) else 'not a list'}")
    else:
        results.add_result("GET /api/states", False, f"Failed: {error or f'Status {status_code}'}")
    
    # Test GET /api/election-types
    success, data, status_code, error = make_request('GET', '/election-types')
    if success and isinstance(data, dict) and 'types' in data:
        types = data['types']
        expected_types = ['Presidential', 'Governorship', 'Senate']
        if all(t in types for t in expected_types):
            results.add_result("GET /api/election-types", True, f"Retrieved {len(types)} election types")
        else:
            results.add_result("GET /api/election-types", False, f"Missing expected election types")
    else:
        results.add_result("GET /api/election-types", False, f"Failed: {error or f'Status {status_code}'}")

def test_authentication_apis(results: TestResults) -> Optional[str]:
    """Test authentication APIs and return user_id if successful"""
    print("Testing Authentication APIs...")
    
    # Test user signup
    signup_data = {
        "name": "Adebayo Ogundimu",
        "email": "adebayo.ogundimu@gmail.com",
        "password": "SecurePass123!",
        "stateOfOrigin": "Lagos",
        "residentState": "Lagos",
        "hasPVC": True
    }
    
    success, data, status_code, error = make_request('POST', '/auth/signup', signup_data)
    user_id = None
    
    if success and isinstance(data, dict) and 'id' in data:
        user_id = data['id']
        results.add_result("POST /api/auth/signup", True, f"User created with ID: {user_id}")
    else:
        # Check if user already exists
        if status_code == 400 and "already exists" in str(data):
            results.add_result("POST /api/auth/signup", True, "User already exists (expected for repeated tests)")
        else:
            results.add_result("POST /api/auth/signup", False, f"Failed: {error or f'Status {status_code}, Data: {data}'}")
    
    # Test user login
    login_data = {
        "email": "adebayo.ogundimu@gmail.com",
        "password": "SecurePass123!"
    }
    
    success, data, status_code, error = make_request('POST', '/auth/login', login_data)
    if success and isinstance(data, dict) and 'id' in data:
        user_id = data['id']  # Get user_id from login if signup failed
        results.add_result("POST /api/auth/login", True, f"Login successful for user: {data.get('name', 'Unknown')}")
    else:
        results.add_result("POST /api/auth/login", False, f"Failed: {error or f'Status {status_code}, Data: {data}'}")
    
    # Test invalid login
    invalid_login = {
        "email": "nonexistent@example.com",
        "password": "wrongpassword"
    }
    
    success, data, status_code, error = make_request('POST', '/auth/login', invalid_login)
    if not success and status_code == 401:
        results.add_result("POST /api/auth/login (invalid)", True, "Correctly rejected invalid credentials")
    else:
        results.add_result("POST /api/auth/login (invalid)", False, f"Should have failed with 401, got {status_code}")
    
    # Test get profile if we have user_id
    if user_id:
        success, data, status_code, error = make_request('GET', f'/auth/profile/{user_id}')
        if success and isinstance(data, dict) and data.get('name') == 'Adebayo Ogundimu':
            results.add_result("GET /api/auth/profile/:user_id", True, f"Profile retrieved for {data['name']}")
        else:
            results.add_result("GET /api/auth/profile/:user_id", False, f"Failed: {error or f'Status {status_code}'}")
    else:
        results.add_result("GET /api/auth/profile/:user_id", False, "No user_id available from signup/login")
    
    return user_id

def test_candidates_apis(results: TestResults) -> Optional[str]:
    """Test candidates APIs and return a candidate_id if successful"""
    print("Testing Candidates APIs...")
    
    # Test GET /api/candidates (all candidates)
    success, data, status_code, error = make_request('GET', '/candidates')
    candidate_id = None
    
    if success and isinstance(data, list):
        results.add_result("GET /api/candidates", True, f"Retrieved {len(data)} candidates")
        if data:
            candidate_id = data[0].get('id')
    else:
        results.add_result("GET /api/candidates", False, f"Failed: {error or f'Status {status_code}'}")
    
    # Test GET /api/candidates with position filter
    success, data, status_code, error = make_request('GET', '/candidates', params={'position': 'Presidential'})
    if success and isinstance(data, list):
        presidential_candidates = [c for c in data if c.get('position') == 'Presidential']
        if len(presidential_candidates) > 0:
            results.add_result("GET /api/candidates?position=Presidential", True, f"Found {len(presidential_candidates)} presidential candidates")
        else:
            results.add_result("GET /api/candidates?position=Presidential", False, "No presidential candidates found")
    else:
        results.add_result("GET /api/candidates?position=Presidential", False, f"Failed: {error or f'Status {status_code}'}")
    
    # Test GET /api/candidates with state and position filter
    success, data, status_code, error = make_request('GET', '/candidates', params={'state': 'Lagos', 'position': 'Governorship'})
    if success and isinstance(data, list):
        results.add_result("GET /api/candidates?state=Lagos&position=Governorship", True, f"Found {len(data)} Lagos governorship candidates")
    else:
        results.add_result("GET /api/candidates?state=Lagos&position=Governorship", False, f"Failed: {error or f'Status {status_code}'}")
    
    # Test GET /api/candidates/:id if we have a candidate_id
    if candidate_id:
        success, data, status_code, error = make_request('GET', f'/candidates/{candidate_id}')
        if success and isinstance(data, dict) and data.get('id') == candidate_id:
            results.add_result("GET /api/candidates/:id", True, f"Retrieved candidate: {data.get('fullName', 'Unknown')}")
        else:
            results.add_result("GET /api/candidates/:id", False, f"Failed: {error or f'Status {status_code}'}")
    else:
        results.add_result("GET /api/candidates/:id", False, "No candidate_id available")
    
    return candidate_id

def test_elections_api(results: TestResults):
    """Test elections API"""
    print("Testing Elections API...")
    
    # Test GET /api/elections
    success, data, status_code, error = make_request('GET', '/elections')
    if success and isinstance(data, list):
        results.add_result("GET /api/elections", True, f"Retrieved {len(data)} elections")
    else:
        results.add_result("GET /api/elections", False, f"Failed: {error or f'Status {status_code}'}")
    
    # Test GET /api/elections with state filter
    success, data, status_code, error = make_request('GET', '/elections', params={'state': 'Lagos'})
    if success and isinstance(data, list):
        results.add_result("GET /api/elections?state=Lagos", True, f"Retrieved {len(data)} Lagos elections")
    else:
        results.add_result("GET /api/elections?state=Lagos", False, f"Failed: {error or f'Status {status_code}'}")

def test_polls_apis(results: TestResults, user_id: Optional[str], candidate_id: Optional[str]):
    """Test polls APIs"""
    print("Testing Polls APIs...")
    
    if not user_id or not candidate_id:
        results.add_result("POST /api/polls/vote", False, "Missing user_id or candidate_id for voting test")
        results.add_result("GET /api/polls/results", False, "Skipping polls results test due to missing dependencies")
        return
    
    # Test POST /api/polls/vote
    vote_data = {
        "userId": user_id,
        "candidateId": candidate_id,
        "state": "Lagos",
        "electionType": "Presidential"
    }
    
    success, data, status_code, error = make_request('POST', '/polls/vote', vote_data)
    if success and isinstance(data, dict) and "message" in data:
        results.add_result("POST /api/polls/vote", True, "Vote recorded successfully")
    else:
        results.add_result("POST /api/polls/vote", False, f"Failed: {error or f'Status {status_code}, Data: {data}'}")
    
    # Test duplicate vote (should update existing vote)
    success, data, status_code, error = make_request('POST', '/polls/vote', vote_data)
    if success and isinstance(data, dict) and "message" in data:
        results.add_result("POST /api/polls/vote (duplicate)", True, "Duplicate vote handled correctly")
    else:
        results.add_result("POST /api/polls/vote (duplicate)", False, f"Failed: {error or f'Status {status_code}'}")
    
    # Test GET /api/polls/results
    success, data, status_code, error = make_request('GET', '/polls/results')
    if success and isinstance(data, list):
        results.add_result("GET /api/polls/results", True, f"Retrieved {len(data)} poll results")
    else:
        results.add_result("GET /api/polls/results", False, f"Failed: {error or f'Status {status_code}'}")
    
    # Test GET /api/polls/results with filters
    success, data, status_code, error = make_request('GET', '/polls/results', params={'state': 'Lagos', 'electionType': 'Presidential'})
    if success and isinstance(data, list):
        results.add_result("GET /api/polls/results?state=Lagos&electionType=Presidential", True, f"Retrieved {len(data)} filtered poll results")
    else:
        results.add_result("GET /api/polls/results?state=Lagos&electionType=Presidential", False, f"Failed: {error or f'Status {status_code}'}")

def main():
    print(f"Starting Backend API Tests for THE CANDIDATE - Nigeria Edition")
    print(f"Backend URL: {BASE_URL}")
    print(f"{'='*60}")
    
    results = TestResults()
    
    # Test in order of dependencies
    test_utility_endpoints(results)
    user_id = test_authentication_apis(results)
    candidate_id = test_candidates_apis(results)
    test_elections_api(results)
    test_polls_apis(results, user_id, candidate_id)
    
    # Print summary
    results.print_summary()
    
    # Return exit code based on results
    return 0 if results.failed == 0 else 1

if __name__ == "__main__":
    exit_code = main()
    sys.exit(exit_code)