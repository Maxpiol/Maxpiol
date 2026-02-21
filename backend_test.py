import requests
import sys
import json
import base64
from datetime import datetime
from io import BytesIO
from PIL import Image
import tempfile
import os

class HairdresserAPITester:
    def __init__(self, base_url="https://mohin-elite-cut.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def log_result(self, test_name, success, response_data=None, error_msg=None):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ PASS: {test_name}")
        else:
            self.failed_tests.append({
                'test': test_name,
                'error': error_msg,
                'response': response_data
            })
            print(f"❌ FAIL: {test_name} - {error_msg}")

    def test_services(self):
        """Test GET /api/services"""
        try:
            response = requests.get(f"{self.api_url}/services", timeout=10)
            
            if response.status_code == 200:
                services = response.json()
                if isinstance(services, list) and len(services) > 0:
                    # Check if services have both hero and regular categories
                    hero_services = [s for s in services if s.get('is_hero', False)]
                    regular_services = [s for s in services if not s.get('is_hero', False)]
                    
                    if len(hero_services) > 0 and len(regular_services) > 0:
                        self.log_result("GET /api/services", True)
                        print(f"   Found {len(hero_services)} hero services, {len(regular_services)} regular services")
                        return True
                    else:
                        self.log_result("GET /api/services", False, error_msg="Missing hero or regular services")
                else:
                    self.log_result("GET /api/services", False, error_msg="No services returned")
            else:
                self.log_result("GET /api/services", False, error_msg=f"Status {response.status_code}")
        except Exception as e:
            self.log_result("GET /api/services", False, error_msg=str(e))
        return False

    def test_validate_pincode(self):
        """Test GET /api/validate-pincode"""
        try:
            # Test valid Hyderabad pincode
            response = requests.get(f"{self.api_url}/validate-pincode?pincode=500001", timeout=10)
            if response.status_code == 200:
                data = response.json()
                if data.get('valid') == True:
                    self.log_result("GET /api/validate-pincode (valid)", True)
                else:
                    self.log_result("GET /api/validate-pincode (valid)", False, error_msg="Expected valid=True")
                    return False
            else:
                self.log_result("GET /api/validate-pincode (valid)", False, error_msg=f"Status {response.status_code}")
                return False

            # Test invalid pincode
            response = requests.get(f"{self.api_url}/validate-pincode?pincode=123456", timeout=10)
            if response.status_code == 200:
                data = response.json()
                if data.get('valid') == False:
                    self.log_result("GET /api/validate-pincode (invalid)", True)
                    return True
                else:
                    self.log_result("GET /api/validate-pincode (invalid)", False, error_msg="Expected valid=False")
            else:
                self.log_result("GET /api/validate-pincode (invalid)", False, error_msg=f"Status {response.status_code}")
        except Exception as e:
            self.log_result("GET /api/validate-pincode", False, error_msg=str(e))
        return False

    def test_bookings(self):
        """Test POST /api/bookings"""
        booking_data = {
            "customer_name": "Test User",
            "phone": "9876543210",
            "service_id": "1",
            "service_name": "Unisex Haircuts",
            "gender": "Male",
            "service_type": "salon",
            "date": "2024-12-25",
            "time_slot": "10:00 AM",
            "pincode": "500001"
        }
        
        try:
            response = requests.post(
                f"{self.api_url}/bookings", 
                json=booking_data,
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            if response.status_code == 200:
                booking = response.json()
                if booking.get('id') and booking.get('customer_name') == "Test User":
                    self.log_result("POST /api/bookings (valid)", True)
                    return True
                else:
                    self.log_result("POST /api/bookings (valid)", False, error_msg="Invalid booking response")
            else:
                self.log_result("POST /api/bookings (valid)", False, error_msg=f"Status {response.status_code}")
        except Exception as e:
            self.log_result("POST /api/bookings (valid)", False, error_msg=str(e))

        # Test invalid pincode
        try:
            invalid_booking = booking_data.copy()
            invalid_booking["pincode"] = "123456"
            response = requests.post(
                f"{self.api_url}/bookings", 
                json=invalid_booking,
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            if response.status_code == 400:
                self.log_result("POST /api/bookings (invalid pincode)", True)
                return True
            else:
                self.log_result("POST /api/bookings (invalid pincode)", False, error_msg=f"Expected 400, got {response.status_code}")
        except Exception as e:
            self.log_result("POST /api/bookings (invalid pincode)", False, error_msg=str(e))
        
        return False

    def test_whatsapp_link(self):
        """Test GET /api/bookings/whatsapp-link"""
        params = {
            "customer_name": "Test User",
            "phone": "9876543210",
            "service_name": "Unisex Haircuts",
            "gender": "Male",
            "service_type": "salon",
            "date": "2024-12-25",
            "time_slot": "10:00 AM",
            "pincode": "500001"
        }
        
        try:
            response = requests.get(f"{self.api_url}/bookings/whatsapp-link", params=params, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                whatsapp_link = data.get('whatsapp_link')
                if whatsapp_link and 'wa.me' in whatsapp_link:
                    self.log_result("GET /api/bookings/whatsapp-link", True)
                    return True
                else:
                    self.log_result("GET /api/bookings/whatsapp-link", False, error_msg="Invalid WhatsApp link")
            else:
                self.log_result("GET /api/bookings/whatsapp-link", False, error_msg=f"Status {response.status_code}")
        except Exception as e:
            self.log_result("GET /api/bookings/whatsapp-link", False, error_msg=str(e))
        
        return False

    def test_reviews(self):
        """Test GET /api/reviews"""
        try:
            response = requests.get(f"{self.api_url}/reviews", timeout=10)
            
            if response.status_code == 200:
                reviews = response.json()
                if isinstance(reviews, list) and len(reviews) > 0:
                    # Check if reviews have required fields
                    first_review = reviews[0]
                    required_fields = ['customer_name', 'rating', 'comment']
                    if all(field in first_review for field in required_fields):
                        self.log_result("GET /api/reviews", True)
                        print(f"   Found {len(reviews)} reviews")
                        return True
                    else:
                        self.log_result("GET /api/reviews", False, error_msg="Missing required fields in review")
                else:
                    self.log_result("GET /api/reviews", False, error_msg="No reviews returned")
            else:
                self.log_result("GET /api/reviews", False, error_msg=f"Status {response.status_code}")
        except Exception as e:
            self.log_result("GET /api/reviews", False, error_msg=str(e))
        
        return False

    def test_contact(self):
        """Test POST /api/contact"""
        contact_data = {
            "name": "Test Contact",
            "email": "test@example.com",
            "phone": "9876543210",
            "pincode": "500001",
            "message": "Test message"
        }
        
        try:
            response = requests.post(
                f"{self.api_url}/contact",
                json=contact_data,
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and data.get('whatsapp_link'):
                    self.log_result("POST /api/contact (valid)", True)
                else:
                    self.log_result("POST /api/contact (valid)", False, error_msg="Missing success or whatsapp_link")
                    return False
            else:
                self.log_result("POST /api/contact (valid)", False, error_msg=f"Status {response.status_code}")
                return False

            # Test invalid pincode
            invalid_contact = contact_data.copy()
            invalid_contact["pincode"] = "123456"
            response = requests.post(
                f"{self.api_url}/contact",
                json=invalid_contact,
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            if response.status_code == 400:
                self.log_result("POST /api/contact (invalid pincode)", True)
                return True
            else:
                self.log_result("POST /api/contact (invalid pincode)", False, error_msg=f"Expected 400, got {response.status_code}")
        except Exception as e:
            self.log_result("POST /api/contact", False, error_msg=str(e))
        
        return False

    def create_test_image(self):
        """Create a valid test image in base64 format"""
        # Create a simple test image with visual content
        img = Image.new('RGB', (200, 200), color='white')
        # Add some visual features (a simple pattern)
        from PIL import ImageDraw
        draw = ImageDraw.Draw(img)
        draw.rectangle([50, 50, 150, 150], fill='blue', outline='black')
        draw.ellipse([75, 75, 125, 125], fill='red', outline='black')
        
        # Convert to base64
        buffer = BytesIO()
        img.save(buffer, format='JPEG')
        buffer.seek(0)
        return buffer.getvalue()

    def test_hairstyle_suggest(self):
        """Test POST /api/hairstyle-suggest"""
        try:
            # Create test image
            image_data = self.create_test_image()
            
            files = {
                'file': ('test.jpg', image_data, 'image/jpeg')
            }
            
            response = requests.post(
                f"{self.api_url}/hairstyle-suggest",
                files=files,
                timeout=30  # AI processing may take longer
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('suggestions') and data.get('face_analysis'):
                    suggestions = data.get('suggestions', [])
                    if len(suggestions) > 0 and 'style_name' in suggestions[0]:
                        self.log_result("POST /api/hairstyle-suggest", True)
                        print(f"   AI returned {len(suggestions)} suggestions")
                        return True
                    else:
                        self.log_result("POST /api/hairstyle-suggest", False, error_msg="Invalid suggestions format")
                else:
                    self.log_result("POST /api/hairstyle-suggest", False, error_msg="Missing suggestions or face_analysis")
            else:
                error_msg = f"Status {response.status_code}"
                try:
                    error_detail = response.json().get('detail', '')
                    if error_detail:
                        error_msg += f": {error_detail}"
                except:
                    pass
                self.log_result("POST /api/hairstyle-suggest", False, error_msg=error_msg)
        except Exception as e:
            self.log_result("POST /api/hairstyle-suggest", False, error_msg=str(e))
        
        return False

    def run_all_tests(self):
        """Run all backend API tests"""
        print("🧪 Starting Hairdresser Website Backend API Tests")
        print(f"🔗 Base URL: {self.base_url}")
        print("=" * 60)
        
        # Test basic connectivity first
        try:
            response = requests.get(f"{self.api_url}/", timeout=10)
            if response.status_code == 200:
                print("✅ API connectivity established")
            else:
                print(f"❌ API connectivity failed: {response.status_code}")
                return False
        except Exception as e:
            print(f"❌ Cannot connect to API: {str(e)}")
            return False

        # Run all tests
        self.test_services()
        self.test_validate_pincode()
        self.test_bookings()
        self.test_whatsapp_link()
        self.test_reviews()
        self.test_contact()
        self.test_hairstyle_suggest()
        
        print("=" * 60)
        print(f"📊 Tests Summary: {self.tests_passed}/{self.tests_run} passed")
        
        if self.failed_tests:
            print("\n❌ Failed Tests:")
            for failure in self.failed_tests:
                print(f"   - {failure['test']}: {failure['error']}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = HairdresserAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())