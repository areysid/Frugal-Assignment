"""
Selenium automation script for Intelligent Registration System.

Covers:
- Printing URL + Title
- Negative Scenario (Last name missing)
- Positive Scenario (All valid fields)
- Form Logic Validation (country → state → city, confirm password mismatch)

Run:
    python selenium_test.py
"""

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import Select
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
import time

BASE_URL = "http://localhost:8000/index.html"   # Ensure server is running


def start_driver():
    options = webdriver.ChromeOptions()
    options.add_argument("--start-maximized")

    driver = webdriver.Chrome(
        service=Service(ChromeDriverManager().install()),
        options=options
    )
    return driver


# ---------------- NEGATIVE FLOW ----------------
def negative_flow(driver):
    print("\n=== NEGATIVE SCENARIO ===")
    driver.get(BASE_URL)
    time.sleep(1)

    print("URL:", driver.current_url)
    print("Title:", driver.title)

    # Fill fields except last name
    driver.find_element(By.ID, "firstName").send_keys("Sidharth")
    driver.find_element(By.ID, "email").send_keys("test@example.com")
    driver.find_element(By.ID, "phone").send_keys("+911234567890")

    driver.find_element(By.CSS_SELECTOR, "input[name='gender'][value='male']").click()

    driver.find_element(By.ID, "password").send_keys("StrongP@ss1")
    driver.find_element(By.ID, "confirmPassword").send_keys("StrongP@ss1")

    driver.find_element(By.ID, "terms").click()

    # Submit
    driver.find_element(By.ID, "submitBtn").click()
    time.sleep(1)

    # Screenshot
    driver.save_screenshot("error-state.png")
    print("Saved: error-state.png")


# ---------------- POSITIVE FLOW ----------------
def positive_flow(driver):
    print("\n=== POSITIVE SCENARIO ===")
    driver.get(BASE_URL)
    time.sleep(1)

    driver.find_element(By.ID, "firstName").send_keys("Sidharth")
    driver.find_element(By.ID, "lastName").send_keys("Malpani")
    driver.find_element(By.ID, "email").send_keys("sid@example.com")
    driver.find_element(By.ID, "phone").send_keys("+911234567890")

    driver.find_element(By.CSS_SELECTOR, "input[name='gender'][value='male']").click()

    driver.find_element(By.ID, "password").send_keys("StrongP@ss1")
    driver.find_element(By.ID, "confirmPassword").send_keys("StrongP@ss1")
    driver.find_element(By.ID, "terms").click()

    # Submit
    driver.find_element(By.ID, "submitBtn").click()
    time.sleep(1)

    driver.save_screenshot("success-state.png")
    print("Saved: success-state.png")


# ---------------- LOGIC VALIDATION ----------------
def form_logic_checks(driver):
    print("\n=== FORM LOGIC VALIDATION ===")
    driver.get(BASE_URL)
    time.sleep(1)

    # Country → State → City
    country = Select(driver.find_element(By.ID, "country"))
    country.select_by_visible_text("India")
    time.sleep(0.3)

    state = Select(driver.find_element(By.ID, "state"))
    state.select_by_visible_text("Maharashtra")
    time.sleep(0.3)

    city = Select(driver.find_element(By.ID, "city"))
    cities_available = [o.text for o in city.options]
    print("Cities loaded:", cities_available)

    # Wrong confirm password
    driver.find_element(By.ID, "firstName").send_keys("A")
    driver.find_element(By.ID, "lastName").send_keys("B")
    driver.find_element(By.ID, "email").send_keys("a@b.com")
    driver.find_element(By.ID, "phone").send_keys("+911234567890")

    driver.find_element(By.CSS_SELECTOR, "input[name='gender'][value='male']").click()

    driver.find_element(By.ID, "password").send_keys("Password1")
    driver.find_element(By.ID, "confirmPassword").send_keys("Mismatch")

    driver.find_element(By.ID, "terms").click()

    # Try submit (should show error)
    driver.find_element(By.ID, "submitBtn").click()
    time.sleep(1)

    driver.save_screenshot("confirm-error.png")
    print("Saved: confirm-error.png")


def main():
    driver = start_driver()

    try:
        negative_flow(driver)
        positive_flow(driver)
        form_logic_checks(driver)
    finally:
        time.sleep(1)
        driver.quit()


if __name__ == "__main__":
    main()
