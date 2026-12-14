

@ui @activation @core
Feature: Self-Service GNSS Service Activation and Scheduling

  Background:
    Given the user "Captain Marcus Vance" is logged into the MyCNAV portal
    And the user navigates to the "GNSS Service Activation & Scheduling Wizard" screen

  @ui @happy-path
  Scenario: Successfully submit immediate GNSS activation for valid C-NAV receiver
    Given the user enters receiver IMEI "300234063912340"
    And the system confirms receiver hardware model as "C-NAV X3"
    And the blacklist check status returns "Clean"
    And the Accounts Receivable standing returns "Approved"
    When the user selects activation schedule mode "Immediate (ASAP)"
    And the user selects service tier "High-Precision Dual Frequency"
    And the user accepts the commercial billing terms
    And the user clicks "Submit & Provision Activation"
    Then the activation request state changes to "Active"
    And an immutable activation audit record is logged
    And a provisioning task is dispatched to the satellite telemetry gateway
    And the user is redirected to the Fleet Receiver Entitlements Dashboard with a success banner

  @ui @validation
  Scenario: Reject activation when duplicate active service interval overlaps on same IMEI
    Given the receiver with IMEI "300234063912340" has an existing service in status "Active"
    When the user selects activation schedule mode "Immediate (ASAP)"
    And the user clicks "Submit & Provision Activation"
    Then the submission is rejected with error "ERR_OVERLAPPING_ACTIVE_INTERVAL"
    And an alert banner displays "An active subscription already exists for this IMEI"
    And no secondary provisioning task or billing line item is created

  @ui @responsive
  Scenario: Responsive layout verification for activation summary card
    Given the user viewport width is resized to 375 pixels
    When the activation cost summary card is rendered
    Then the daily rate, total estimated cost, and terms checkbox stack vertically
    And all interactive elements maintain a minimum touch target size of 44 by 44 pixels

#------------------------------------------------------------------------

@ui @security @blacklist
Feature: Hardware Blacklist Registry and Receiver Validation

  Background:
    Given the BlacklistedDevice registry contains IMEI "300999000111222"

  @ui @validation
  Scenario: Hard stop triggered upon entering blacklisted receiver IMEI
    Given the user is on the "GNSS Service Activation & Scheduling Wizard" screen
    When the user inputs IMEI "300999000111222" into the lookup field
    And the system queries the centralized BlacklistedDevice table
    Then the lookup fails with error code "ERR_DEVICE_BLACKLISTED"
    And a red destructive banner displays "Device Blacklisted: Provisioning Prohibited"
    And the "Submit & Provision Activation" button is disabled
    And zero downstream provisioning requests or billing records are emitted

  @ui @accessibility
  Scenario: Blacklist error notification conforms to WCAG 2.2 AA accessibility standards
    Given the user is focused on the IMEI input field on the "GNSS Service Activation & Scheduling Wizard" screen
    When the blacklist error "ERR_DEVICE_BLACKLISTED" is triggered
    Then the error notification container has ARIA attribute "role='alert'"
    And the text contrast ratio against background exceeds 4.5:1
    And the input field displays an accessible error description linked via "aria-describedby"

#------------------------------------------------------------------------

@ui @finance @ar-check
Feature: Accounts Receivable Check with 14-Day Offline Cache

  Background:
    Given the customer organization "Starlight Marine Ltd" has an account in the portal

  @ui @happy-path
  Scenario: PeopleSoft ERP unreachable but recent cached AR snapshot approves activation
    Given PeopleSoft ERP returns HTTP status 503 Service Unavailable
    And the local cached AR snapshot timestamp is 3 days old
    And the cached credit hold flag is "CLEAR"
    When the user submits an activation request on the "GNSS Service Activation & Scheduling Wizard" screen
    Then the system accepts the AR validation via offline cache
    And an informational notice displays "Processed using cached financial status from 3 days ago"
    And the activation workflow proceeds without interruption

  @ui @validation
  Scenario: Activation blocked when AR cache is older than 14 days and ERP is down
    Given PeopleSoft ERP returns a gateway timeout error
    And the local cached AR snapshot timestamp is 15 days old
    When the user submits an activation request on the "GNSS Service Activation & Scheduling Wizard" screen
    Then the activation is halted with error "ERR_AR_CACHE_STALE_GATEWAY_DOWN"
    And a warning message displays "Credit validation unavailable. Contact Key Account Manager."
    And the activation request remains in status "Pending Verification"

  @ui @happy-path
  Scenario: Internal Sales and Project accounts bypass AR balance hold
    Given the organization account is flagged as "Internal S&P"
    And the customer enters a valid Project Code "PRJ-NAV-9921" and Activity Code "ACT-01"
    When the user clicks "Validate IMEI & Blacklist" on the "GNSS Service Activation & Scheduling Wizard" screen
    Then the AR balance check is marked "BYPASSED (S&P Authorized)"
    And the activation action buttons remain enabled

#------------------------------------------------------------------------

@ui @trials @fleet-dashboard
Feature: Automated 24-Hour Free-of-Cost Trials

  Background:
    Given the user navigates to the "Fleet Receiver Entitlements Dashboard" screen

  @ui @happy-path
  Scenario: Activate 24-hour FOC trial and display prominent amber indicator badge
    Given the receiver "IMEI 300456012987110" is eligible for testing
    When the user submits a "24-Hour FOC Trial" activation
    Then the receiver record appears in the grid with status "FOC Trial"
    And the status column displays an amber visual pill badge "badge-warning"
    And the Active FOC Trials metric card increments by 1
    And the trial expiry timestamp is set to exactly 86400 seconds from start time

  @ui @validation
  Scenario: Enforce automated trial termination when 24-hour window expires
    Given a receiver has an active FOC trial with expiration timestamp reached
    When the automated background expiration worker executes
    Then the receiver status transitions from "FOC Trial" to "Expired"
    And satellite positioning service authorization is revoked
    And zero billing line items are generated for the 24-hour interval
    And an entry is appended to the Receiver Detail audit timeline

#------------------------------------------------------------------------

@ui @billing @peoplesoft
Feature: Commercial Billing and PeopleSoft Line-Item Dispatch

  Background:
    Given the user "Elena Rostova" is logged in as "Customer Finance"
    And the user navigates to the "Commercial Billing & PeopleSoft Line Items" screen

  @ui @happy-path
  Scenario: Generate immutable daily billing line item and display synchronization status
    Given an active service on receiver "IMEI 300234063912340" concludes a 24-hour billing cycle
    When the billing ledger generates transaction record "TX-88201"
    Then the line item appears in the Billing Line Items Table with status "Dispatched"
    And the daily rate, customer ID, and PeopleSoft sync timestamp are displayed
    And the Unbilled Accrual Total metric updates accordingly

  @ui @validation
  Scenario: Retry failed PeopleSoft ERP billing synchronization
    Given a billing line item "TX-88195" displays status "Sync Failed"
    And the user is authenticated with Key Account Manager privileges
    When the user clicks the "Retry ERP Sync" action button for "TX-88195"
    Then the system re-queues the record with exponential backoff
    And the table row status badge updates to "Queued for Sync"
    And the active GNSS satellite positioning service remains unaffected

#------------------------------------------------------------------------

@ui @admin @notifications
Feature: Role-Based Access Control and Service Expiration Alerting

  Background:
    Given the user navigates to the "Customer User & Organization Administration" screen

  @ui @happy-path
  Scenario: Customer Admin creates a new operational user with Fleet role
    When the user clicks "Add New User"
    And the user fills in Full Name "Sarah Connor", Email "sconnor@pacificmarine.com", and Role "Customer User"
    And the user clicks "Save User"
    Then the new user record appears in the User Management Table
    And an invitation email with secure activation link is dispatched
    And the user record is scoped strictly to OrganizationID "ORG-PACIFIC-01"

  @ui @happy-path
  Scenario: Automated notification threshold triggered at T-7 days prior to expiry
    Given a receiver with IMEI "300123987456123" is active on vessel "MV Pacific Quest"
    And the subscription expiry date is exactly 7 days from current date
    When the scheduled expiration alerting worker executes
    Then an automated email notification is sent to configured organization alert recipients
    And the Fleet Receiver Entitlements Dashboard updates the "Expiring within 7 Days" counter
    And the Receiver Detail screen appends an event to the Audit Trail Timeline
