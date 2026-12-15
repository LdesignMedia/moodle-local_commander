# This file is part of Moodle - http://moodle.org/
#
# Moodle is free software: you can redistribute it and/or modify
# it under the terms of the GNU General Public License as published by
# the Free Software Foundation, either version 3 of the License, or
# (at your option) any later version.
#
# Moodle is distributed in the hope that it will be useful,
# but WITHOUT ANY WARRANTY; without even the implied warranty of
# MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
# GNU General Public License for more details.
#
# You should have received a copy of the GNU General Public License
# along with Moodle.  If not, see <http://www.gnu.org/licenses/>.
#
# Basic searching test for different users
#
# @package   local_commander
# @copyright 2019 MFreak.nl
# @author    Luuk Verhoeven
# @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later

@local @local_commander @_only_local @javascript
Feature: Can use local commander search tool
  In order to use the local commander in Moodle
  As an admin or teacher
  I have to be able to search in local commander

  Background:
    Given the following "courses" exist:
      | fullname | shortname | format | enablecompletion |
      | Course 1 | C1        | topics | 1                |
    And the following "users" exist:
      | username |
      | teacher1 |
      | student1 |
    And the following "course enrolments" exist:
      | user     | course | role           |
      | teacher1 | C1     | editingteacher |
      | student1 | C1     | student        |
    And the following "activities" exist:
      | activity | course | name   |
      | page     | C1     | Page 1 |
      | page     | C1     | Page 2 |

  @javascript
  Scenario: Open local_commander
    Given I log in as "admin"
    And I navigate to "Plugins > Local plugins > Commander / Quick navigation" in site administration
    When I set the field "s_local_commander_keys" to "75"
    And I click on "Save changes" "button"
    Then the field "s_local_commander_keys" matches value "75"
    And I am on homepage
    And I wait "2" seconds
    And I press the k key
    And I wait "2" seconds
    And I should see "Local Commander" in the "body" "css_element"

  @javascript
  Scenario: Open local_commander with multiple keys
    Given I log in as "admin"
    And I navigate to "Plugins > Local plugins > Commander / Quick navigation" in site administration
    When I set the field "s_local_commander_keys" to "75,74"
    And I click on "Save changes" "button"
    Then the field "s_local_commander_keys" matches value "75,74"
    And I am on homepage
    And I wait "2" seconds
    And I press the k key
    And I wait "1" seconds
    And I should see "Local Commander" in the "body" "css_element"
    And I press the escape key
    And I wait "1" seconds
    And I press the j key
    And I wait "1" seconds
    And I should see "Local Commander" in the "body" "css_element"

  Scenario: Open Commander with a shortcut and recover from an empty search
    Given the following config values are set as admin:
      | keys | 75 | local_commander |
    And I log in as "admin"
    And I am on homepage
    When I press the k key
    Then I should see "Suggested destinations" in the "#local_commander_modal" "css_element"
    And "Quick navigation" "button" should not exist
    When I set the field "local_commander_command" to "zzzzxyzunmatched"
    Then I should see "No matching destinations" in the "#local_commander_modal" "css_element"
    When I click on "#local_commander_modal .local-commander-close" "css_element"
    Then "#local_commander_modal[open]" "css_element" should not exist

  Scenario: Search course destinations as an editing teacher
    Given the following config values are set as admin:
      | keys | 75 | local_commander |
    And I log in as "teacher1"
    And I am on "Course 1" course homepage
    When I press the k key
    And I set the field "local_commander_command" to "Gradebook setup"
    Then I should see "Gradebook setup" in the "#local_commander_results" "css_element"
    And "#local_commander_command[aria-activedescendant]" "css_element" should exist

  Scenario: Commander is unavailable to a student
    Given I log in as "student1"
    When I am on "Course 1" course homepage
    Then "#local_commander_modal" "css_element" should not exist
