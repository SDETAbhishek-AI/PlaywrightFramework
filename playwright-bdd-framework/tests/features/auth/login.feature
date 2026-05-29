Feature: Authentication

  Rule: Users can login via the UI

    Scenario: Successful login
      Given I am on the login page
      When I login with valid credentials
      Then I should be logged in

